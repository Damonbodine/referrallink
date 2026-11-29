import { v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";

const serviceCategoryValidator = v.union(v.literal("Housing"), v.literal("FoodAssistance"), v.literal("MentalHealth"), v.literal("SubstanceAbuse"), v.literal("Employment"), v.literal("LegalAid"), v.literal("Healthcare"), v.literal("ChildCare"), v.literal("Transportation"), v.literal("Education"), v.literal("DomesticViolence"), v.literal("DisabilityServices"), v.literal("SeniorServices"), v.literal("FinancialAssistance"));
const urgencyValidator = v.union(v.literal("Routine"), v.literal("Urgent"), v.literal("Emergency"));
const statusValidator = v.union(v.literal("Draft"), v.literal("Sent"), v.literal("Accepted"), v.literal("InProgress"), v.literal("Completed"), v.literal("Declined"), v.literal("NoShow"), v.literal("Expired"));

async function getMe(ctx: any) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  return await ctx.db.query("users").withIndex("by_clerkId", (q: any) => q.eq("clerkId", identity.subject)).unique();
}

export const list = query({
  args: {
    status: v.optional(v.string()),
    urgency: v.optional(v.string()),
    clientId: v.optional(v.id("clients")),
    providerId: v.optional(v.id("providers")),
  },
  handler: async (ctx, args) => {
    const me = await getMe(ctx);
    if (!me || !me.isActive || !me.isActive) return [];
    let referrals;
    if (args.status) {
      referrals = await ctx.db.query("referrals").withIndex("by_status", (q: any) => q.eq("status", args.status)).take(100);
    } else if (args.clientId) {
      referrals = await ctx.db.query("referrals").withIndex("by_clientId", (q: any) => q.eq("clientId", args.clientId)).take(100);
    } else if (args.providerId) {
      referrals = await ctx.db.query("referrals").withIndex("by_providerId", (q: any) => q.eq("providerId", args.providerId)).take(100);
    } else {
      referrals = await ctx.db.query("referrals").order("desc").take(100);
    }
    if (me.role === "CaseManager") {
      referrals = referrals.filter((r) => r.referredById === me._id);
    } else if (me.role === "ProviderContact" && me.providerId) {
      referrals = referrals.filter((r) => r.providerId === me.providerId);
    }
    if (args.urgency) {
      referrals = referrals.filter((r) => r.urgency === args.urgency);
    }
    const enriched = await Promise.all(referrals.map(async (r) => {
      const client = await ctx.db.get(r.clientId);
      const provider = await ctx.db.get(r.providerId);
      const referredBy = await ctx.db.get(r.referredById);
      return {
        ...r,
        clientName: client ? `${client.firstName} ${client.lastName}` : "Unknown",
        providerName: provider?.organizationName ?? "Unknown",
        referredByName: referredBy?.name ?? "Unknown",
      };
    }));
    return enriched;
  },
});

export const getById = query({
  args: { referralId: v.id("referrals") },
  handler: async (ctx, args) => {
    const me = await getMe(ctx);
    if (!me || !me.isActive || !me.isActive) return null;
    const referral = await ctx.db.get(args.referralId);
    if (!referral) return null;
    if (me.role === "CaseManager" && referral.referredById !== me._id) return null;
    if (me.role === "ProviderContact" && referral.providerId !== me.providerId) return null;
    const client = await ctx.db.get(referral.clientId);
    const provider = await ctx.db.get(referral.providerId);
    const referredBy = await ctx.db.get(referral.referredById);
    return {
      ...referral,
      clientName: client ? `${client.firstName} ${client.lastName}` : "Unknown",
      clientDob: client?.dateOfBirth,
      clientPhone: client?.phone,
      clientEmail: client?.email,
      providerName: provider?.organizationName ?? "Unknown",
      providerPhone: provider?.contactPhone,
      providerCategories: provider?.serviceCategories,
      referredByName: referredBy?.name ?? "Unknown",
    };
  },
});

export const create = mutation({
  args: {
    clientId: v.id("clients"), providerId: v.id("providers"),
    serviceCategory: serviceCategoryValidator, urgency: urgencyValidator,
    status: v.union(v.literal("Draft"), v.literal("Sent")),
    referralDate: v.string(), targetDate: v.optional(v.string()),
    reasonForReferral: v.string(), clientConsent: v.boolean(),
    specialInstructions: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const me = await getMe(ctx);
    if (!me || !me.isActive || !me.isActive) throw new Error("Not authenticated");
    if (me.role !== "Admin" && me.role !== "CaseManager") throw new Error("Forbidden");
    if (args.status === "Sent" && !args.clientConsent) throw new Error("Client consent required to send referral");
    return await ctx.db.insert("referrals", { ...args, referredById: me._id, createdAt: Date.now() });
  },
});

export const updateStatus = mutation({
  args: {
    referralId: v.id("referrals"),
    status: statusValidator,
    declineReason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const me = await getMe(ctx);
    if (!me || !me.isActive || !me.isActive) throw new Error("Not authenticated");
    const referral = await ctx.db.get(args.referralId);
    if (!referral) throw new Error("Referral not found");
    if (me.role === "CaseManager" && referral.referredById !== me._id) throw new Error("Forbidden");
    if (me.role === "ProviderContact" && referral.providerId !== me.providerId) throw new Error("Forbidden");
    if (args.status === "Sent" && referral.status === "Draft" && !referral.clientConsent) throw new Error("Client consent required");
    if (args.status === "Declined" && !args.declineReason) throw new Error("Decline reason required");
    const update: any = { status: args.status };
    if (args.declineReason) update.declineReason = args.declineReason;
    await ctx.db.patch(args.referralId, update);
  },
});

export const update = mutation({
  args: {
    referralId: v.id("referrals"),
    serviceCategory: v.optional(serviceCategoryValidator),
    urgency: v.optional(urgencyValidator),
    targetDate: v.optional(v.string()),
    reasonForReferral: v.optional(v.string()),
    clientConsent: v.optional(v.boolean()),
    specialInstructions: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const me = await getMe(ctx);
    if (!me || !me.isActive || !me.isActive) throw new Error("Not authenticated");
    if (me.role !== "Admin" && me.role !== "CaseManager") throw new Error("Forbidden");
    const referral = await ctx.db.get(args.referralId);
    if (!referral) throw new Error("Referral not found");
    if (me.role === "CaseManager" && referral.referredById !== me._id) throw new Error("Forbidden");
    const { referralId, ...fields } = args;
    const updates = Object.fromEntries(Object.entries(fields).filter(([_, val]) => val !== undefined));
    await ctx.db.patch(referralId, updates);
  },
});

export const getDashboardStats = query({
  args: {},
  handler: async (ctx) => {
    const me = await getMe(ctx);
    if (!me || !me.isActive || !me.isActive) return { draft: 0, sent: 0, accepted: 0, inProgress: 0, needsFollowUp: 0, expired: 0 };
    let referrals = await ctx.db.query("referrals").take(100);
    if (me.role === "CaseManager") {
      referrals = referrals.filter((r) => r.referredById === me._id);
    }
    const now = Date.now();
    const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
    const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
    const sentReferrals = referrals.filter((r) => r.status === "Sent");
    const needsFollowUp = [];
    for (const r of sentReferrals) {
      const refDate = new Date(r.referralDate).getTime();
      if (now - refDate >= threeDaysMs) {
        const followUps = await ctx.db.query("followUps").withIndex("by_referralId", (q: any) => q.eq("referralId", r._id)).take(100);
        if (followUps.length === 0) needsFollowUp.push(r);
      }
    }
    return {
      draft: referrals.filter((r) => r.status === "Draft").length,
      sent: sentReferrals.length,
      accepted: referrals.filter((r) => r.status === "Accepted").length,
      inProgress: referrals.filter((r) => r.status === "InProgress").length,
      needsFollowUp: needsFollowUp.length,
      expired: referrals.filter((r) => r.status === "Expired").length,
    };
  },
});

export const getAdminStats = query({
  args: {},
  handler: async (ctx) => {
    const me = await getMe(ctx);
    if (!me || !me.isActive || (me.role !== "Admin" && me.role !== "Viewer")) return null;
    const referrals = await ctx.db.query("referrals").take(100);
    const providers = await ctx.db.query("providers").take(100);
    const now = new Date();
    const thisMonth = referrals.filter((r) => { const d = new Date(r.referralDate); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
    const lastMonth = referrals.filter((r) => { const d = new Date(r.referralDate); const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1); return d.getMonth() === lm.getMonth() && d.getFullYear() === lm.getFullYear(); });
    const statusCounts: Record<string, number> = {};
    for (const r of referrals) { statusCounts[r.status] = (statusCounts[r.status] || 0) + 1; }
    const providerCounts = new Map<string, number>();
    for (const r of referrals) { providerCounts.set(r.providerId.toString(), (providerCounts.get(r.providerId.toString()) || 0) + 1); }
    const topProviders = [...providerCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, count]) => {
      const p = providers.find((pr) => pr._id.toString() === id);
      return { name: p?.organizationName ?? "Unknown", count, capacity: p?.capacity ?? "Unknown" };
    });
    const capacityCounts = { Available: providers.filter((p) => p.capacity === "Available").length, Limited: providers.filter((p) => p.capacity === "Limited").length, Full: providers.filter((p) => p.capacity === "Full").length };
    return {
      thisMonthCount: thisMonth.length,
      lastMonthCount: lastMonth.length,
      statusCounts,
      topProviders,
      capacityCounts,
    };
  },
});

export const getByClient = query({
  args: { clientId: v.id("clients") },
  handler: async (ctx, args) => {
    const me = await getMe(ctx);
    if (!me || !me.isActive || !me.isActive) return [];
    let referrals = await ctx.db.query("referrals").withIndex("by_clientId", (q: any) => q.eq("clientId", args.clientId)).order("desc").take(100);
    if (me.role === "CaseManager") {
      referrals = referrals.filter((r) => r.referredById === me._id);
    }
    const enriched = await Promise.all(referrals.map(async (r) => {
      const provider = await ctx.db.get(r.providerId);
      return { ...r, providerName: provider?.organizationName ?? "Unknown" };
    }));
    return enriched;
  },
});

export const expireSentReferrals = internalMutation({
  args: {},
  handler: async (ctx) => {
    const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
    const cutoff = new Date(Date.now() - fourteenDaysMs).toISOString().split("T")[0];
    const sent = await ctx.db.query("referrals").withIndex("by_status", (q: any) => q.eq("status", "Sent")).take(100);
    let count = 0;
    for (const r of sent) {
      if (r.referralDate <= cutoff) {
        await ctx.db.patch(r._id, { status: "Expired" as const });
        count++;
      }
    }
    return count;
  },
});