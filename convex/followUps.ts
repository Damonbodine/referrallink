import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getActiveUser } from "./access";

export const listByReferral = query({
  args: { referralId: v.id("referrals") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    if (!(await getActiveUser(ctx))) return [];
    const followUps = await ctx.db.query("followUps").withIndex("by_referralId", (q) => q.eq("referralId", args.referralId)).order("asc").take(100);
    const enriched = await Promise.all(followUps.map(async (f) => {
      const user = await ctx.db.get(f.contactedBy);
      return { ...f, contactedByName: user?.name ?? "Unknown" };
    }));
    return enriched;
  },
});

export const create = mutation({
  args: {
    referralId: v.id("referrals"),
    followUpDate: v.string(),
    method: v.union(v.literal("Phone"), v.literal("Email"), v.literal("InPerson"), v.literal("Portal")),
    outcome: v.union(v.literal("NoAnswer"), v.literal("ClientConfirmedAttendance"), v.literal("ClientMissedAppointment"), v.literal("ServiceInProgress"), v.literal("ServiceCompleted"), v.literal("NeedsReReferral")),
    notes: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const me = await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject)).unique();
    if (!me || !me.isActive || (me.role !== "Admin" && me.role !== "CaseManager")) throw new Error("Forbidden");
    const referral = await ctx.db.get(args.referralId);
    if (!referral) throw new Error("Referral not found");
    return await ctx.db.insert("followUps", { ...args, contactedBy: me._id, createdAt: Date.now() });
  },
});