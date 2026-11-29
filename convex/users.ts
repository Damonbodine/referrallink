import { v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    return user;
  },
});

export const upsertFromClerk = mutation({
  // Name, email and Clerk id come from the verified session, never the
  // browser. Role and activation are only ever set by an Admin.
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const name = identity.name ?? identity.givenName ?? identity.email ?? "New user";
    const email = identity.email ?? "";
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { name, email });
      return existing._id;
    }
    return await ctx.db.insert("users", {
      clerkId: identity.subject,
      name,
      email,
      role: "Viewer",
      // New sign-ups wait for an Admin to activate them.
      isActive: false,
      createdAt: Date.now(),
    });
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    const me = await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject)).unique();
    if (!me || !me.isActive || me.role !== "Admin") return [];
    return await ctx.db.query("users").order("desc").take(100);
  },
});

export const updateRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(v.literal("Admin"), v.literal("CaseManager"), v.literal("ProviderContact"), v.literal("Viewer")),
    providerId: v.optional(v.id("providers")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const me = await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject)).unique();
    if (!me || !me.isActive || me.role !== "Admin") throw new Error("Forbidden");
    const user = await ctx.db.get(args.userId);
    if (!user) throw new Error("User not found");
    await ctx.db.patch(args.userId, { role: args.role, providerId: args.providerId });
  },
});
export const setActive = mutation({
  args: { userId: v.id("users"), isActive: v.boolean() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const me = await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject)).unique();
    if (!me || !me.isActive || me.role !== "Admin") throw new Error("Forbidden");
    if (args.userId === me._id) throw new Error("You can't deactivate yourself");
    const user = await ctx.db.get(args.userId);
    if (!user) throw new Error("User not found");
    await ctx.db.patch(args.userId, { isActive: args.isActive });
  },
});

// Bootstrap the first Admin in a fresh deployment. Not callable from the
// browser; run it from the Convex CLI after that person has signed in once:
//   npx convex run users:activateAdmin '{"email":"admin@example.org"}' --prod
export const activateAdmin = internalMutation({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const matches = (await ctx.db.query("users").take(1000)).filter(
      (u) => u.email.toLowerCase() === args.email.toLowerCase()
    );
    if (matches.length !== 1) {
      throw new Error(`Expected one user with that email, found ${matches.length}`);
    }
    await ctx.db.patch(matches[0]._id, { role: "Admin", isActive: true });
    return matches[0]._id;
  },
});
