import { query } from "./_generated/server";

export const referralVolumeByMonth = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    const me = await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject)).unique();
    if (!me || !me.isActive || (me.role !== "Admin" && me.role !== "Viewer")) return [];
    const referrals = await ctx.db.query("referrals").take(100);
    const months: Record<string, number> = {};
    for (let i = 11; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      months[key] = 0;
    }
    for (const r of referrals) {
      const key = r.referralDate.substring(0, 7);
      if (key in months) months[key]++;
    }
    return Object.entries(months).map(([month, count]) => ({ month, count }));
  },
});

export const providerPerformance = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    const me = await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject)).unique();
    if (!me || !me.isActive || (me.role !== "Admin" && me.role !== "Viewer")) return [];
    const providers = await ctx.db.query("providers").take(100);
    const referrals = await ctx.db.query("referrals").take(100);
    const outcomes = await ctx.db.query("referralOutcomes").take(100);
    const outcomeMap = new Map(outcomes.map((o) => [o.referralId.toString(), o]));
    return providers.map((p) => {
      const pRefs = referrals.filter((r) => r.providerId === p._id);
      const pOutcomes = pRefs.map((r) => outcomeMap.get(r._id.toString())).filter(Boolean);
      const successful = pOutcomes.filter((o) => o!.outcomeStatus === "Successful" || o!.outcomeStatus === "PartiallySuccessful").length;
      return {
        providerName: p.organizationName,
        totalReferrals: pRefs.length,
        successRate: pOutcomes.length > 0 ? Math.round((successful / pOutcomes.length) * 100) : 0,
        completedCount: pOutcomes.length,
      };
    }).filter((p) => p.totalReferrals > 0).sort((a, b) => b.totalReferrals - a.totalReferrals);
  },
});

export const caseManagerWorkload = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    const me = await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject)).unique();
    if (!me || !me.isActive || (me.role !== "Admin" && me.role !== "Viewer")) return [];
    const users = await ctx.db.query("users").take(100);
    const caseManagers = users.filter((u) => u.role === "CaseManager");
    const referrals = await ctx.db.query("referrals").take(100);
    const now = new Date();
    return caseManagers.map((cm) => {
      const cmRefs = referrals.filter((r) => r.referredById === cm._id);
      const open = cmRefs.filter((r) => !["Completed", "Declined", "Expired", "NoShow"].includes(r.status)).length;
      const completedThisMonth = cmRefs.filter((r) => { const d = new Date(r.referralDate); return r.status === "Completed" && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).length;
      return { name: cm.name, openReferrals: open, completedThisMonth };
    });
  },
});