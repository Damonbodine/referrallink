import { QueryCtx, MutationCtx } from "./_generated/server";

/**
 * The signed-in user's record, only if an Admin has activated it.
 * A Clerk sign-in alone is not enough to see ReferralLink data.
 */
export async function getActiveUser(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  const user = await ctx.db
    .query("users")
    .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
    .unique();
  if (!user || !user.isActive) return null;
  return user;
}
