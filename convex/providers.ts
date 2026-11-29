import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getActiveUser } from "./access";

const serviceCategoryValidator = v.union(v.literal("Housing"), v.literal("FoodAssistance"), v.literal("MentalHealth"), v.literal("SubstanceAbuse"), v.literal("Employment"), v.literal("LegalAid"), v.literal("Healthcare"), v.literal("ChildCare"), v.literal("Transportation"), v.literal("Education"), v.literal("DomesticViolence"), v.literal("DisabilityServices"), v.literal("SeniorServices"), v.literal("FinancialAssistance"));

export const list = query({
  args: {
    status: v.optional(v.union(v.literal("Active"), v.literal("Inactive"))),
    serviceCategory: v.optional(v.string()),
    capacity: v.optional(v.union(v.literal("Available"), v.literal("Limited"), v.literal("Full"))),
    acceptingReferrals: v.optional(v.boolean()),
    search: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    if (!(await getActiveUser(ctx))) return [];
    let providers;
    if (args.status) {
      providers = await ctx.db.query("providers").withIndex("by_status", (q) => q.eq("status", args.status!)).take(100);
    } else {
      providers = await ctx.db.query("providers").order("desc").take(100);
    }
    if (args.serviceCategory) {
      providers = providers.filter((p) => p.serviceCategories.includes(args.serviceCategory as any));
    }
    if (args.capacity) {
      providers = providers.filter((p) => p.capacity === args.capacity);
    }
    if (args.acceptingReferrals !== undefined) {
      providers = providers.filter((p) => p.acceptingReferrals === args.acceptingReferrals);
    }
    if (args.search) {
      const s = args.search.toLowerCase();
      providers = providers.filter((p) => p.organizationName.toLowerCase().includes(s));
    }
    return providers;
  },
});

export const getById = query({
  args: { providerId: v.id("providers") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    if (!(await getActiveUser(ctx))) return null;
    return await ctx.db.get(args.providerId);
  },
});

export const create = mutation({
  args: {
    organizationName: v.string(), contactName: v.string(), contactEmail: v.string(), contactPhone: v.string(),
    street: v.string(), city: v.string(), state: v.string(), zip: v.string(),
    serviceCategories: v.array(serviceCategoryValidator),
    acceptingReferrals: v.boolean(),
    capacity: v.union(v.literal("Available"), v.literal("Limited"), v.literal("Full")),
    languages: v.array(v.string()),
    hoursOfOperation: v.optional(v.string()),
    eligibilityNotes: v.optional(v.string()),
    website: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const me = await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject)).unique();
    if (!me || !me.isActive || me.role !== "Admin") throw new Error("Forbidden");
    return await ctx.db.insert("providers", { ...args, status: "Active" as const, createdAt: Date.now() });
  },
});

export const update = mutation({
  args: {
    providerId: v.id("providers"),
    organizationName: v.optional(v.string()), contactName: v.optional(v.string()), contactEmail: v.optional(v.string()), contactPhone: v.optional(v.string()),
    street: v.optional(v.string()), city: v.optional(v.string()), state: v.optional(v.string()), zip: v.optional(v.string()),
    serviceCategories: v.optional(v.array(serviceCategoryValidator)),
    acceptingReferrals: v.optional(v.boolean()),
    capacity: v.optional(v.union(v.literal("Available"), v.literal("Limited"), v.literal("Full"))),
    languages: v.optional(v.array(v.string())),
    hoursOfOperation: v.optional(v.string()),
    eligibilityNotes: v.optional(v.string()),
    website: v.optional(v.string()),
    status: v.optional(v.union(v.literal("Active"), v.literal("Inactive"))),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const me = await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject)).unique();
    if (!me || !me.isActive || me.role !== "Admin") throw new Error("Forbidden");
    const provider = await ctx.db.get(args.providerId);
    if (!provider) throw new Error("Provider not found");
    const { providerId, ...fields } = args;
    const updates = Object.fromEntries(Object.entries(fields).filter(([_, val]) => val !== undefined));
    await ctx.db.patch(providerId, updates);
  },
});