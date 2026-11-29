import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getActiveUser } from "./access";

export const getByReferral = query({
  args: { referralId: v.id("referrals") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    if (!(await getActiveUser(ctx))) return null;
    const outcomes = await ctx.db.query("referralOutcomes").withIndex("by_referralId", (q) => q.eq("referralId", args.referralId)).collect();
    return outcomes[0] ?? null;
  },
});

export const create = mutation({
  args: {
    referralId: v.id("referrals"),
    outcomeDate: v.string(),
    outcomeStatus: v.union(v.literal("Successful"), v.literal("PartiallySuccessful"), v.literal("Unsuccessful"), v.literal("ClientWithdrew"), v.literal("ProviderUnableToServe")),
    servicesProvided: v.string(),
    clientSatisfaction: v.optional(v.union(v.literal("VeryDissatisfied"), v.literal("Dissatisfied"), v.literal("Neutral"), v.literal("Satisfied"), v.literal("VerySatisfied"))),
    followUpNeeded: v.boolean(),
    followUpNotes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const me = await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject)).unique();
    if (!me || !me.isActive || (me.role !== "Admin" && me.role !== "CaseManager" && me.role !== "ProviderContact")) throw new Error("Forbidden");
    const existing = await ctx.db.query("referralOutcomes").withIndex("by_referralId", (q) => q.eq("referralId", args.referralId)).collect();
    if (existing.length > 0) throw new Error("Outcome already exists for this referral");
    return await ctx.db.insert("referralOutcomes", { ...args, completedById: me._id, createdAt: Date.now() });
  },
});