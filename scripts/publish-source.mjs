import fs from "node:fs";
import process from "node:process";
import git from "isomorphic-git";

const [dir, remoteUrl, branch = "main"] = process.argv.slice(2);
const token = process.env.SITES_TOKEN;
delete process.env.SITES_TOKEN;

if (!dir || !remoteUrl || !token) {
  throw new Error("Missing publish arguments or credential");
}

await git.init({ fs, dir, defaultBranch: branch });
await git.add({ fs, dir, filepath: "." });

const status = await git.statusMatrix({ fs, dir });
const hasChanges = status.some(([, head, workdir, stage]) => head !== workdir || workdir !== stage);
if (hasChanges) {
  await git.commit({
    fs,
    dir,
    author: { name: "Codex", email: "codex@openai.com" },
    message: "Publish AA split assistant",
  });
}

const commitSha = await git.resolveRef({ fs, dir, ref: "HEAD" });
await git.addRemote({ fs, dir, remote: "origin", url: remoteUrl, force: true });

const authenticatedHttp = {
  async request({ url, method = "GET", headers = {}, body }) {
    const chunks = [];
    if (body) {
      for await (const chunk of body) chunks.push(Buffer.from(chunk));
    }
    const response = await fetch(url, {
      method,
      headers: { ...headers, Authorization: `Bearer ${token}` },
      body: chunks.length ? Buffer.concat(chunks) : undefined,
      redirect: "follow",
    });
    return {
      url: response.url,
      method,
      statusCode: response.status,
      statusMessage: response.statusText,
      headers: Object.fromEntries(response.headers.entries()),
      body: response.body,
    };
  },
};

await git.push({ fs, http: authenticatedHttp, dir, remote: "origin", ref: branch, force: true });
process.stdout.write(JSON.stringify({ commit_sha: commitSha }));
