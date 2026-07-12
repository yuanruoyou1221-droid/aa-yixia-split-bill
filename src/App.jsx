import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BeerBottle,
  BowlFood,
  Cake,
  CaretRight,
  Check,
  CheckCircle,
  Copy,
  DotsThree,
  House,
  Plus,
  Receipt,
  ShareNetwork,
  Tray,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import { splitBill } from "./billing.js";

const DEFAULT_MEMBERS = [
  { id: "wang", name: "小王", initial: "王", color: "blue" },
  { id: "li", name: "小李", initial: "李", color: "aqua" },
  { id: "chen", name: "小陈", initial: "陈", color: "violet" },
  { id: "zhou", name: "小周", initial: "周", color: "amber" },
];

const MEMBER_COLORS = ["blue", "aqua", "violet", "amber"];

function createMember(name, index) {
  const trimmed = name.trim();
  const hasChinese = /[\u3400-\u9fff]/.test(trimmed);
  return {
    id: `member-${Date.now()}-${index}`,
    name: trimmed,
    initial: hasChinese ? trimmed.slice(-1) : trimmed.slice(0, 1).toUpperCase(),
    color: MEMBER_COLORS[index % MEMBER_COLORS.length],
  };
}

const INITIAL_ITEMS = [
  { id: 1, name: "火锅套餐", amount: 180, members: ["wang", "li", "chen", "zhou"], mode: "equal", icon: "hotpot", includeAll: true },
  { id: 2, name: "啤酒", amount: 60, members: ["wang", "li", "chen"], mode: "equal", icon: "beer", includeAll: false },
  { id: 3, name: "甜品", amount: 45, members: ["wang", "li"], mode: "equal", icon: "dessert", includeAll: false },
  { id: 4, name: "服务费", amount: 43, members: ["wang", "li", "chen", "zhou"], mode: "proportional", icon: "service", includeAll: true },
];

const ICONS = {
  hotpot: BowlFood,
  beer: BeerBottle,
  dessert: Cake,
  service: Tray,
};

const money = (value) => `¥${value.toFixed(2)}`;

function Avatar({ member, selected = true, compact = false, onClick }) {
  return (
    <button
      type="button"
      className={`avatar-button ${compact ? "compact" : ""} ${selected ? "selected" : "muted"}`}
      onClick={onClick}
      aria-pressed={selected}
      aria-label={`${selected ? "取消" : "选择"}${member.name}`}
    >
      <span className={`avatar avatar-${member.color}`}>{member.initial}</span>
      {selected && (
        <span className="avatar-check" aria-hidden="true">
          <Check weight="bold" />
        </span>
      )}
      {!compact && <span className="avatar-name">{member.name}</span>}
    </button>
  );
}

function Header({ billName, total, members, activeMemberIds, onToggleMember, onManageMembers, onBack, onShare, onMenu, menuOpen, onReset }) {
  return (
    <header className="hero">
      <div className="top-actions">
        <button type="button" className="icon-button" aria-label="返回首页" onClick={onBack}>
          <ArrowLeft />
        </button>
        <div className="top-actions-right">
          <button type="button" className="icon-button" aria-label="分享账单" onClick={onShare}>
            <ShareNetwork />
          </button>
          <button type="button" className="icon-button" aria-label="更多选项" onClick={onMenu}>
            <DotsThree weight="bold" />
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="overflow-menu">
          <button type="button" onClick={onReset}>重置示例账单</button>
        </div>
      )}
      <div className="brand">AA一下</div>
      <div className="bill-title">{billName}</div>
      <div className="total-row">
        <div>
          <span className="eyebrow">总金额</span>
          <strong>{money(total)}</strong>
        </div>
        <span className="people-count"><b>{activeMemberIds.length}</b> 人参与<small>点击头像调整</small></span>
      </div>
      <div className="member-row" aria-label="参与者">
        {members.map((member) => (
          <Avatar
            key={member.id}
            member={member}
            selected={activeMemberIds.includes(member.id)}
            onClick={() => onToggleMember(member.id)}
          />
        ))}
        <button type="button" className="add-member-avatar" onClick={onManageMembers} aria-label="添加参与者">
          <span><Plus weight="bold" /></span>
          <small>添加</small>
        </button>
      </div>
    </header>
  );
}

function ItemRow({ item, activeMembers, onEdit }) {
  const Icon = ICONS[item.icon] || Receipt;
  const selectedCount = item.members.filter((memberId) => activeMembers.some((member) => member.id === memberId)).length;
  const label = item.mode === "proportional" ? "按比例" : selectedCount === activeMembers.length ? "全员" : `${selectedCount}人`;
  return (
    <button type="button" className="item-row" onClick={() => onEdit(item)}>
      <span className="item-icon" aria-hidden="true"><Icon /></span>
      <span className="item-main">
        <span className="item-name">{item.name}</span>
        <strong>{money(item.amount)}</strong>
      </span>
      <span className="assignment">
        <span className="assignment-label">参与人</span>
        <b>{label}</b>
        <span className="mini-members">
          {activeMembers.map((member) => (
            <span key={member.id} className={`mini-avatar ${item.members.includes(member.id) ? "active" : "inactive"}`}>
              {member.initial}
              {item.members.includes(member.id) && <Check weight="bold" />}
            </span>
          ))}
        </span>
      </span>
      <CaretRight className="row-caret" aria-hidden="true" />
    </button>
  );
}

function EditSheet({ item, activeMembers, onClose, onSave }) {
  const [draft, setDraft] = useState(item);
  const toggleMember = (memberId) => {
    setDraft((current) => {
      const members = current.members.includes(memberId)
        ? current.members.filter((id) => id !== memberId)
        : [...current.members, memberId];
      return { ...current, members, includeAll: members.length === activeMembers.length };
    });
  };

  const valid = draft.name.trim() && Number(draft.amount) > 0 && draft.members.length > 0;
  return (
    <div className="sheet-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="sheet" role="dialog" aria-modal="true" aria-label={item.id ? "编辑项目" : "添加项目"}>
        <div className="sheet-handle" />
        <div className="sheet-title-row">
          <div>
            <span>{item.id ? "编辑项目" : "添加项目"}</span>
            <h2>{draft.name || "新消费"}</h2>
          </div>
          <button type="button" className="close-button" onClick={onClose} aria-label="关闭"><X /></button>
        </div>
        <div className="field-grid">
          <label>
            项目名称
            <input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} autoFocus={!item.id} />
          </label>
          <label>
            金额
            <span className="money-input"><span>¥</span><input type="number" min="0" step="0.01" value={draft.amount} onChange={(event) => setDraft({ ...draft, amount: Number(event.target.value) })} /></span>
          </label>
        </div>
        <div className="sheet-section-title">
          <span>选择参与人</span>
          <button type="button" onClick={() => setDraft({ ...draft, members: activeMembers.map((member) => member.id), includeAll: true })}>选择全员</button>
        </div>
        <div className="sheet-members">
          {activeMembers.map((member) => (
            <Avatar key={member.id} member={member} selected={draft.members.includes(member.id)} onClick={() => toggleMember(member.id)} />
          ))}
        </div>
        <div className="mode-switch" aria-label="分摊方式">
          <button type="button" className={draft.mode === "equal" ? "active" : ""} onClick={() => setDraft({ ...draft, mode: "equal" })}>按人数均分</button>
          <button type="button" className={draft.mode === "proportional" ? "active" : ""} onClick={() => setDraft({ ...draft, mode: "proportional" })}>按消费比例</button>
        </div>
        {!draft.members.length && <p className="form-error">请至少选择一位参与者</p>}
        <button type="button" className="sheet-primary" disabled={!valid} onClick={() => onSave({ ...draft, name: draft.name.trim() })}>
          保存项目
        </button>
      </section>
    </div>
  );
}

function HomeScreen({ billName, total, participantCount, onCreate, onContinue }) {
  return (
    <main className="mobile-prototype home-screen">
      <header className="home-hero">
        <div className="home-brand-row">
          <span className="home-mark"><Receipt weight="bold" /></span>
          <span>AA一下</span>
        </div>
        <p className="home-eyebrow">轻松分账，清楚到每一项</p>
        <h1>聚在一起，<br />账也算得明白。</h1>
        <p className="home-subtitle">默认全员参与，只调整没有消费的人，两分钟完成一笔 AA 账单。</p>
        <button type="button" className="home-create" onClick={onCreate}>
          <span><Plus weight="bold" />新建账单</span><ArrowRight />
        </button>
      </header>
      <section className="home-content">
        <div className="home-section-title">
          <div><span>最近账单</span><h2>继续上一次分账</h2></div>
          <span className="recent-count">1 笔</span>
        </div>
        <button type="button" className="recent-bill" onClick={onContinue}>
          <span className="recent-icon"><BowlFood /></span>
          <span className="recent-main"><b>{billName}</b><small>{participantCount} 人参与 · 刚刚编辑</small></span>
          <span className="recent-amount"><b>{money(total)}</b><small>继续编辑</small></span>
          <CaretRight />
        </button>
        <div className="home-feature-row">
          <div><UsersThree /><span><b>按人分配</b><small>谁消费谁承担</small></span></div>
          <div><Receipt /><span><b>明细透明</b><small>每笔都能核对</small></span></div>
        </div>
      </section>
    </main>
  );
}

function CreateBillSheet({ onClose, onCreate }) {
  const [name, setName] = useState("朋友聚餐");
  const [members, setMembers] = useState(DEFAULT_MEMBERS);
  const [selectedIds, setSelectedIds] = useState(DEFAULT_MEMBERS.map((member) => member.id));
  const [newMemberName, setNewMemberName] = useState("");
  const [memberError, setMemberError] = useState("");

  const toggleMember = (memberId) => {
    setSelectedIds((current) => current.includes(memberId)
      ? current.filter((id) => id !== memberId)
      : members.filter((member) => current.includes(member.id) || member.id === memberId).map((member) => member.id)
    );
  };

  const addMember = () => {
    const trimmed = newMemberName.trim();
    if (!trimmed) return;
    if (members.some((member) => member.name.toLocaleLowerCase() === trimmed.toLocaleLowerCase())) {
      setMemberError("这个名字已经在参与人中");
      return;
    }
    const member = createMember(trimmed, members.length);
    setMembers((current) => [...current, member]);
    setSelectedIds((current) => [...current, member.id]);
    setNewMemberName("");
    setMemberError("");
  };

  return (
    <div className="sheet-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="sheet create-sheet" role="dialog" aria-modal="true" aria-label="新建账单">
        <div className="sheet-handle" />
        <div className="sheet-title-row">
          <div><span>开始分账</span><h2>新建账单</h2></div>
          <button type="button" className="close-button" onClick={onClose} aria-label="关闭"><X /></button>
        </div>
        <label className="create-name-field">
          账单名称
          <input value={name} onChange={(event) => setName(event.target.value)} autoFocus />
        </label>
        <div className="sheet-section-title">
          <span>选择参与人（至少 2 人）</span>
          <b>{selectedIds.length} 人</b>
        </div>
        <div className="member-add-row">
          <input
            value={newMemberName}
            onChange={(event) => { setNewMemberName(event.target.value); setMemberError(""); }}
            onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addMember(); } }}
            placeholder="输入姓名，例如：小赵"
            aria-label="新参与者姓名"
          />
          <button type="button" onClick={addMember} disabled={!newMemberName.trim()}><Plus weight="bold" />添加</button>
        </div>
        {memberError && <p className="form-error member-error">{memberError}</p>}
        <div className="sheet-members scrollable-members">
          {members.map((member) => (
            <Avatar key={member.id} member={member} selected={selectedIds.includes(member.id)} onClick={() => toggleMember(member.id)} />
          ))}
        </div>
        {selectedIds.length < 2 && <p className="form-error">请至少选择两位参与者</p>}
        <button
          type="button"
          className="sheet-primary"
          disabled={!name.trim() || selectedIds.length < 2}
          onClick={() => onCreate({ name: name.trim(), members, memberIds: selectedIds })}
        >
          创建并添加消费
        </button>
      </section>
    </div>
  );
}

function MemberManagerSheet({ members, activeMemberIds, onClose, onSave }) {
  const [draftMembers, setDraftMembers] = useState(members);
  const [selectedIds, setSelectedIds] = useState(activeMemberIds);
  const [newMemberName, setNewMemberName] = useState("");
  const [memberError, setMemberError] = useState("");

  const toggleMember = (memberId) => {
    setSelectedIds((current) => current.includes(memberId)
      ? current.filter((id) => id !== memberId)
      : draftMembers.filter((member) => current.includes(member.id) || member.id === memberId).map((member) => member.id)
    );
  };

  const addMember = () => {
    const trimmed = newMemberName.trim();
    if (!trimmed) return;
    if (draftMembers.some((member) => member.name.toLocaleLowerCase() === trimmed.toLocaleLowerCase())) {
      setMemberError("这个名字已经在参与人中");
      return;
    }
    const member = createMember(trimmed, draftMembers.length);
    setDraftMembers((current) => [...current, member]);
    setSelectedIds((current) => [...current, member.id]);
    setNewMemberName("");
    setMemberError("");
  };

  return (
    <div className="sheet-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="sheet member-manager-sheet" role="dialog" aria-modal="true" aria-label="管理参与者">
        <div className="sheet-handle" />
        <div className="sheet-title-row">
          <div><span>账单成员</span><h2>管理参与者</h2></div>
          <button type="button" className="close-button" onClick={onClose} aria-label="关闭"><X /></button>
        </div>
        <div className="member-add-row manager-add-row">
          <input
            value={newMemberName}
            onChange={(event) => { setNewMemberName(event.target.value); setMemberError(""); }}
            onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addMember(); } }}
            placeholder="输入姓名继续添加"
            aria-label="新参与者姓名"
            autoFocus
          />
          <button type="button" onClick={addMember} disabled={!newMemberName.trim()}><Plus weight="bold" />添加</button>
        </div>
        {memberError && <p className="form-error member-error">{memberError}</p>}
        <div className="sheet-section-title">
          <span>点击头像选择参与人</span>
          <b>{selectedIds.length} 人参与</b>
        </div>
        <div className="sheet-members scrollable-members manager-members">
          {draftMembers.map((member) => (
            <Avatar key={member.id} member={member} selected={selectedIds.includes(member.id)} onClick={() => toggleMember(member.id)} />
          ))}
        </div>
        {selectedIds.length < 2 && <p className="form-error">请至少选择两位参与者</p>}
        <button
          type="button"
          className="sheet-primary"
          disabled={selectedIds.length < 2}
          onClick={() => onSave({ members: draftMembers, memberIds: selectedIds })}
        >
          保存参与者
        </button>
      </section>
    </div>
  );
}

function Settlement({ billName, items, activeMembers, onBack, onCopy }) {
  const activeMemberIds = activeMembers.map((member) => member.id);
  const shares = useMemo(() => splitBill(items, activeMemberIds), [items, activeMemberIds.join("|")]);
  const payer = activeMembers.find((member) => member.id === "li") || activeMembers[0];
  const transfers = activeMembers.filter((member) => member.id !== payer.id && shares[member.id] > 0).map((member) => ({
    from: member,
    to: payer,
    amount: shares[member.id],
  }));
  const total = items.reduce((sum, item) => sum + item.amount, 0);

  return (
    <main className="mobile-prototype result-screen">
      <header className="result-hero">
        <div className="top-actions">
          <button type="button" className="icon-button" aria-label="返回编辑" onClick={onBack}><ArrowLeft /></button>
          <button type="button" className="icon-button" aria-label="复制结算结果" onClick={onCopy}><Copy /></button>
        </div>
        <div className="success-mark"><CheckCircle weight="fill" /></div>
        <span className="result-kicker">账单已算清</span>
        <h1>{money(total)}</h1>
        <p>{billName} · 由{payer.name}垫付 · 预计 {transfers.length} 笔转账</p>
      </header>
      <section className="result-content">
        <div className="section-heading">
          <div><span>转账方案</span><h2>最少转账路径</h2></div>
          <span className="settled-badge">共 {transfers.length} 笔</span>
        </div>
        <div className="transfer-list">
          {transfers.map((transfer) => (
            <div className="transfer-row" key={transfer.from.id}>
              <span className={`avatar avatar-${transfer.from.color}`}>{transfer.from.initial}</span>
              <span className="transfer-text"><b>{transfer.from.name}</b><small>转给 {transfer.to.name}</small></span>
              <strong>{money(transfer.amount)}</strong>
              <ArrowRight />
            </div>
          ))}
        </div>
        <div className="breakdown">
          <div className="section-heading compact-heading"><div><span>费用明细</span><h2>每个人承担</h2></div></div>
          <div className="share-grid">
            {activeMembers.map((member) => (
              <div key={member.id} className="share-cell">
                <span className={`avatar avatar-${member.color}`}>{member.initial}</span>
                <span>{member.name}</span>
                <b>{money(shares[member.id])}</b>
              </div>
            ))}
          </div>
        </div>
      </section>
      <footer className="result-footer">
        <button type="button" className="secondary-button" onClick={onBack}>返回修改</button>
        <button type="button" className="primary-button compact-primary" onClick={onCopy}><ShareNetwork /><span>分享结果</span></button>
      </footer>
    </main>
  );
}

export function App() {
  const [members, setMembers] = useState(DEFAULT_MEMBERS);
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [billName, setBillName] = useState("周末火锅局");
  const [activeMemberIds, setActiveMemberIds] = useState(DEFAULT_MEMBERS.map((member) => member.id));
  const [editingItem, setEditingItem] = useState(null);
  const [creatingBill, setCreatingBill] = useState(false);
  const [managingMembers, setManagingMembers] = useState(false);
  const [screen, setScreen] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const activeMembers = members.filter((member) => activeMemberIds.includes(member.id));
  const total = items.reduce((sum, item) => sum + item.amount, 0);
  const incomplete = items.filter((item) => !item.members.length || item.amount <= 0).length;
  const canSettle = items.length > 0 && incomplete === 0;
  const previewShares = splitBill(items, activeMemberIds);
  const payerId = activeMemberIds.includes("li") ? "li" : activeMemberIds[0];
  const estimatedTransfers = activeMemberIds.filter((memberId) => memberId !== payerId && previewShares[memberId] > 0).length;

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  };

  const saveItem = (draft) => {
    setItems((current) => draft.id
      ? current.map((item) => item.id === draft.id ? draft : item)
      : [...current, { ...draft, id: Date.now(), icon: "service" }]
    );
    setEditingItem(null);
    notify(draft.id ? "项目已更新" : "项目已添加");
  };

  const toggleMember = (memberId) => {
    const isActive = activeMemberIds.includes(memberId);
    if (isActive && activeMemberIds.length <= 2) {
      notify("至少保留两位参与者");
      return;
    }

    const nextIds = isActive
      ? activeMemberIds.filter((id) => id !== memberId)
      : members.filter((member) => activeMemberIds.includes(member.id) || member.id === memberId).map((member) => member.id);

    setActiveMemberIds(nextIds);
    setItems((current) => current.map((item) => ({
      ...item,
      members: isActive
        ? item.members.filter((id) => id !== memberId)
        : item.includeAll && !item.members.includes(memberId) ? [...item.members, memberId] : item.members,
    })));
    notify(isActive ? "已移出参与者" : "已加入参与者");
  };

  const createBill = ({ name, members: createdMembers, memberIds }) => {
    setBillName(name);
    setMembers(createdMembers);
    setActiveMemberIds(memberIds);
    setItems([]);
    setCreatingBill(false);
    setScreen("edit");
  };

  const saveMemberList = ({ members: nextMembers, memberIds }) => {
    setMembers(nextMembers);
    setActiveMemberIds(memberIds);
    setItems((current) => current.map((item) => ({
      ...item,
      members: item.includeAll
        ? [...memberIds]
        : item.members.filter((memberId) => memberIds.includes(memberId)),
    })));
    setManagingMembers(false);
    notify(`已更新为 ${memberIds.length} 位参与者`);
  };

  const resetSample = () => {
    setBillName("周末火锅局");
    setMembers(DEFAULT_MEMBERS);
    setActiveMemberIds(DEFAULT_MEMBERS.map((member) => member.id));
    setItems(INITIAL_ITEMS);
    setMenuOpen(false);
    notify("示例账单已重置");
  };

  const copyResult = async () => {
    const shares = splitBill(items, activeMemberIds);
    const text = `${billName} ${money(total)}\n${activeMembers.map((member) => `${member.name}：${money(shares[member.id])}`).join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      notify("结算结果已复制");
    } catch {
      notify("已生成分享内容");
    }
  };

  if (screen === "home") {
    return (
      <>
        <HomeScreen
          billName={billName}
          total={total}
          participantCount={activeMemberIds.length}
          onCreate={() => setCreatingBill(true)}
          onContinue={() => setScreen("edit")}
        />
        {creatingBill && <CreateBillSheet onClose={() => setCreatingBill(false)} onCreate={createBill} />}
        {toast && <div className="toast">{toast}</div>}
      </>
    );
  }

  if (screen === "result") {
    return (
      <>
        <Settlement billName={billName} items={items} activeMembers={activeMembers} onBack={() => setScreen("edit")} onCopy={copyResult} />
        {toast && <div className="toast">{toast}</div>}
      </>
    );
  }

  return (
    <>
      <main className="mobile-prototype edit-screen">
        <Header
          billName={billName}
          total={total}
          members={members}
          activeMemberIds={activeMemberIds}
          onToggleMember={toggleMember}
          onManageMembers={() => setManagingMembers(true)}
          onBack={() => setScreen("home")}
          onShare={copyResult}
          onMenu={() => setMenuOpen((open) => !open)}
          menuOpen={menuOpen}
          onReset={resetSample}
        />
        <section className="bill-surface" aria-label="账单项目">
          {!items.length && (
            <div className="empty-bill">
              <Receipt />
              <b>还没有消费项目</b>
              <span>添加第一笔消费后即可开始分账</span>
            </div>
          )}
          <div className="item-list">
            {items.map((item) => <ItemRow key={item.id} item={item} activeMembers={activeMembers} onEdit={setEditingItem} />)}
          </div>
          <button
            type="button"
            className="add-item"
            onClick={() => setEditingItem({ id: null, name: "", amount: 0, members: [...activeMemberIds], mode: "equal", icon: "service", includeAll: true })}
          >
            <Plus /> 添加项目
          </button>
        </section>
        <footer className="action-footer">
          <div className={`allocation-status ${incomplete ? "warning" : ""}`}>
            {incomplete ? <Receipt /> : <CheckCircle weight="fill" />}
            <span>{!items.length ? "请先添加消费项目" : incomplete ? `${incomplete} 项未完成` : <>已分配 <b>{money(total)}</b> · 预计 <b>{estimatedTransfers}</b> 笔转账</>}</span>
          </div>
          <button type="button" className="primary-button" disabled={!canSettle} onClick={() => setScreen("result")}> 
            <span>生成结算</span><ArrowRight />
          </button>
        </footer>
      </main>
      {editingItem && <EditSheet item={editingItem} activeMembers={activeMembers} onClose={() => setEditingItem(null)} onSave={saveItem} />}
      {managingMembers && (
        <MemberManagerSheet
          members={members}
          activeMemberIds={activeMemberIds}
          onClose={() => setManagingMembers(false)}
          onSave={saveMemberList}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
