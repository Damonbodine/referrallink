import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const list = query({
  args: { status: v.optional(v.union(v.literal("Active"), v.literal("Inactive"), v.literal("Archived"))) },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    const me = await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject)).unique();
    if (!me || !me.isActive || !me.isActive) return [];
    let clients;
    if (args.status) {
      clients = await ctx.db.query("clients").withIndex("by_status", (q) => q.eq("status", args.status!)).take(100);
    } else {
      clients = await ctx.db.query("clients").order("desc").take(100);
    }
    if (me.role === "CaseManager") {
      clients = clients.filter((c) => c.assignedCaseManagerId === me._id);
    } else if (me.role === "ProviderContact") {
      return [];
    }
    const usersMap = new Map<string, string>();
    for (const c of clients) {
      if (!usersMap.has(c.assignedCaseManagerId.toString())) {
        const u = await ctx.db.get(c.assignedCaseManagerId);
        usersMap.set(c.assignedCaseManagerId.toString(), u?.name ?? "Unknown");
      }
    }
    return clients.map((c) => ({ ...c, assignedCaseManagerName: usersMap.get(c.assignedCaseManagerId.toString()) ?? "Unknown" }));
  },
});

export const getById = query({
  args: { clientId: v.id("clients") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const me = await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject)).unique();
    if (!me || !me.isActive || !me.isActive) return null;
    const client = await ctx.db.get(args.clientId);
    if (!client) return null;
    if (me.role === "CaseManager" && client.assignedCaseManagerId !== me._id) return null;
    if (me.role === "ProviderContact") {
      return { _id: client._id, firstName: client.firstName, lastName: client.lastName, dateOfBirth: client.dateOfBirth, phone: client.phone, email: client.email };
    }
    const cm = await ctx.db.get(client.assignedCaseManagerId);
    return { ...client, assignedCaseManagerName: cm?.name ?? "Unknown" };
  },
});

export const create = mutation({
  args: {
    firstName: v.string(), lastName: v.string(), dateOfBirth: v.string(), phone: v.string(), email: v.string(),
    street: v.string(), city: v.string(), state: v.string(), zip: v.string(),
    primaryLanguage: v.union(v.literal("English"), v.literal("Spanish"), v.literal("Vietnamese"), v.literal("Mandarin"), v.literal("Arabic"), v.literal("Other")),
    householdSize: v.number(),
    incomeLevel: v.union(v.literal("BelowPoverty"), v.literal("LowIncome"), v.literal("ModerateIncome"), v.literal("AboveModerate")),
    insuranceStatus: v.union(v.literal("Uninsured"), v.literal("Medicaid"), v.literal("Medicare"), v.literal("Private"), v.literal("Other")),
    notes: v.optional(v.string()),
    status: v.union(v.literal("Active"), v.literal("Inactive"), v.literal("Archived")),
    assignedCaseManagerId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const me = await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject)).unique();
    if (!me || !me.isActive || (me.role !== "Admin" && me.role !== "CaseManager")) throw new Error("Forbidden");
    return await ctx.db.insert("clients", { ...args, createdAt: Date.now() });
  },
});

export const update = mutation({
  args: {
    clientId: v.id("clients"),
    firstName: v.optional(v.string()), lastName: v.optional(v.string()), dateOfBirth: v.optional(v.string()),
    phone: v.optional(v.string()), email: v.optional(v.string()),
    street: v.optional(v.string()), city: v.optional(v.string()), state: v.optional(v.string()), zip: v.optional(v.string()),
    primaryLanguage: v.optional(v.union(v.literal("English"), v.literal("Spanish"), v.literal("Vietnamese"), v.literal("Mandarin"), v.literal("Arabic"), v.literal("Other"))),
    householdSize: v.optional(v.number()),
    incomeLevel: v.optional(v.union(v.literal("BelowPoverty"), v.literal("LowIncome"), v.literal("ModerateIncome"), v.literal("AboveModerate"))),
    insuranceStatus: v.optional(v.union(v.literal("Uninsured"), v.literal("Medicaid"), v.literal("Medicare"), v.literal("Private"), v.literal("Other"))),
    notes: v.optional(v.string()),
    status: v.optional(v.union(v.literal("Active"), v.literal("Inactive"), v.literal("Archived"))),
    assignedCaseManagerId: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const me = await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject)).unique();
    if (!me || !me.isActive || (me.role !== "Admin" && me.role !== "CaseManager")) throw new Error("Forbidden");
    const client = await ctx.db.get(args.clientId);
    if (!client) throw new Error("Client not found");
    if (me.role === "CaseManager" && client.assignedCaseManagerId !== me._id) throw new Error("Forbidden");
    const { clientId, ...fields } = args;
    const updates = Object.fromEntries(Object.entries(fields).filter(([_, val]) => val !== undefined));
    await ctx.db.patch(clientId, updates);
  },
});