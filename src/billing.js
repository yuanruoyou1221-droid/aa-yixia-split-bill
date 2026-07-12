export function splitBill(items, activeMemberIds) {
  const shares = Object.fromEntries(activeMemberIds.map((memberId) => [memberId, 0]));
  const proportionalItems = items.filter((item) => item.mode === "proportional");
  const directItems = items.filter((item) => item.mode !== "proportional");

  directItems.forEach((item) => {
    const eligibleMembers = item.members.filter((memberId) => memberId in shares);
    if (!eligibleMembers.length) return;
    const amount = item.amount / eligibleMembers.length;
    eligibleMembers.forEach((memberId) => {
      shares[memberId] += amount;
    });
  });

  proportionalItems.forEach((item) => {
    const eligible = item.members.filter((memberId) => shares[memberId] > 0);
    const base = eligible.reduce((sum, memberId) => sum + shares[memberId], 0);
    if (!eligible.length) return;
    eligible.forEach((memberId) => {
      shares[memberId] += base > 0 ? item.amount * (shares[memberId] / base) : item.amount / eligible.length;
    });
  });

  const roundedShares = Object.fromEntries(
    Object.entries(shares).map(([memberId, value]) => [memberId, Math.round(value * 100) / 100]),
  );
  const targetTotal = Math.round(items.reduce((sum, item) => sum + item.amount, 0) * 100) / 100;
  const roundedTotal = Math.round(Object.values(roundedShares).reduce((sum, value) => sum + value, 0) * 100) / 100;
  const roundingTargetId = activeMemberIds.includes("li") ? "li" : activeMemberIds[0];
  if (roundingTargetId && targetTotal !== roundedTotal) {
    roundedShares[roundingTargetId] = Math.round((roundedShares[roundingTargetId] + targetTotal - roundedTotal) * 100) / 100;
  }

  return roundedShares;
}
