import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    name: v.string(),
    email: v.string(),
    role: v.union(v.literal("Admin"), v.literal("CaseManager"), v.literal("ProviderContact"), v.literal("Viewer")),
    providerId: v.optional(v.id("providers")),
    isActive: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_clerkId", ["clerkId"])
    .index("by_email", ["email"])
    .index("by_role", ["role"]),

  clients: defineTable({
    firstName: v.string(),
    lastName: v.string(),
    dateOfBirth: v.string(),
    phone: v.string(),
    email: v.string(),
    street: v.string(),
    city: v.string(),
    state: v.string(),
    zip: v.string(),
    primaryLanguage: v.union(v.literal("English"), v.literal("Spanish"), v.literal("Vietnamese"), v.literal("Mandarin"), v.literal("Arabic"), v.literal("Other")),
    householdSize: v.number(),
    incomeLevel: v.union(v.literal("BelowPoverty"), v.literal("LowIncome"), v.literal("ModerateIncome"), v.literal("AboveModerate")),
    insuranceStatus: v.union(v.literal("Uninsured"), v.literal("Medicaid"), v.literal("Medicare"), v.literal("Private"), v.literal("Other")),
    notes: v.optional(v.string()),
    status: v.union(v.literal("Active"), v.literal("Inactive"), v.literal("Archived")),
    assignedCaseManagerId: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_assignedCaseManagerId", ["assignedCaseManagerId"])
    .index("by_status", ["status"]),

  providers: defineTable({
    organizationName: v.string(),
    contactName: v.string(),
    contactEmail: v.string(),
    contactPhone: v.string(),
    street: v.string(),
    city: v.string(),
    state: v.string(),
    zip: v.string(),
    serviceCategories: v.array(v.union(v.literal("Housing"), v.literal("FoodAssistance"), v.literal("MentalHealth"), v.literal("SubstanceAbuse"), v.literal("Employment"), v.literal("LegalAid"), v.literal("Healthcare"), v.literal("ChildCare"), v.literal("Transportation"), v.literal("Education"), v.literal("DomesticViolence"), v.literal("DisabilityServices"), v.literal("SeniorServices"), v.literal("FinancialAssistance"))),
    acceptingReferrals: v.boolean(),
    capacity: v.union(v.literal("Available"), v.literal("Limited"), v.literal("Full")),
    languages: v.array(v.string()),
    hoursOfOperation: v.optional(v.string()),
    eligibilityNotes: v.optional(v.string()),
    website: v.optional(v.string()),
    status: v.union(v.literal("Active"), v.literal("Inactive")),
    createdAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_capacity", ["capacity"]),

  referrals: defineTable({
    clientId: v.id("clients"),
    providerId: v.id("providers"),
    referredById: v.id("users"),
    serviceCategory: v.union(v.literal("Housing"), v.literal("FoodAssistance"), v.literal("MentalHealth"), v.literal("SubstanceAbuse"), v.literal("Employment"), v.literal("LegalAid"), v.literal("Healthcare"), v.literal("ChildCare"), v.literal("Transportation"), v.literal("Education"), v.literal("DomesticViolence"), v.literal("DisabilityServices"), v.literal("SeniorServices"), v.literal("FinancialAssistance")),
    urgency: v.union(v.literal("Routine"), v.literal("Urgent"), v.literal("Emergency")),
    status: v.union(v.literal("Draft"), v.literal("Sent"), v.literal("Accepted"), v.literal("InProgress"), v.literal("Completed"), v.literal("Declined"), v.literal("NoShow"), v.literal("Expired")),
    referralDate: v.string(),
    targetDate: v.optional(v.string()),
    reasonForReferral: v.string(),
    clientConsent: v.boolean(),
    specialInstructions: v.optional(v.string()),
    declineReason: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_clientId", ["clientId"])
    .index("by_providerId", ["providerId"])
    .index("by_referredById", ["referredById"])
    .index("by_status", ["status"])
    .index("by_referredById_status", ["referredById", "status"]),

  followUps: defineTable({
    referralId: v.id("referrals"),
    followUpDate: v.string(),
    method: v.union(v.literal("Phone"), v.literal("Email"), v.literal("InPerson"), v.literal("Portal")),
    contactedBy: v.id("users"),
    outcome: v.union(v.literal("NoAnswer"), v.literal("ClientConfirmedAttendance"), v.literal("ClientMissedAppointment"), v.literal("ServiceInProgress"), v.literal("ServiceCompleted"), v.literal("NeedsReReferral")),
    notes: v.string(),
    createdAt: v.number(),
  })
    .index("by_referralId", ["referralId"]),

  referralOutcomes: defineTable({
    referralId: v.id("referrals"),
    outcomeDate: v.string(),
    outcomeStatus: v.union(v.literal("Successful"), v.literal("PartiallySuccessful"), v.literal("Unsuccessful"), v.literal("ClientWithdrew"), v.literal("ProviderUnableToServe")),
    servicesProvided: v.string(),
    clientSatisfaction: v.optional(v.union(v.literal("VeryDissatisfied"), v.literal("Dissatisfied"), v.literal("Neutral"), v.literal("Satisfied"), v.literal("VerySatisfied"))),
    followUpNeeded: v.boolean(),
    followUpNotes: v.optional(v.string()),
    completedById: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_referralId", ["referralId"]),
});