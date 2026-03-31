import { internalMutation } from "./_generated/server";

export const seedAll = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("users").take(1);
    if (existing.length > 0) return;

    // Users
    const adminId = await ctx.db.insert("users", { clerkId: "user_admin_001", name: "Sarah Mitchell", email: "sarah@referrallink.org", role: "Admin", isActive: true, createdAt: Date.now() });
    const cm1Id = await ctx.db.insert("users", { clerkId: "user_cm_001", name: "Marcus Johnson", email: "marcus@referrallink.org", role: "CaseManager", isActive: true, createdAt: Date.now() });
    const cm2Id = await ctx.db.insert("users", { clerkId: "user_cm_002", name: "Linda Garcia", email: "linda@referrallink.org", role: "CaseManager", isActive: true, createdAt: Date.now() });

    // Providers
    const p1Id = await ctx.db.insert("providers", { organizationName: "Hope Community Health Center", contactName: "David Chen", contactEmail: "david@hopecommunity.org", contactPhone: "512-555-0101", street: "200 E 6th St", city: "Austin", state: "TX", zip: "78701", serviceCategories: ["Healthcare", "MentalHealth"], acceptingReferrals: true, capacity: "Available", languages: ["English", "Spanish", "Mandarin"], hoursOfOperation: "Mon-Fri 8am-6pm", eligibilityNotes: "Accepts uninsured and Medicaid", website: "https://hopecommunity.org", status: "Active", createdAt: Date.now() });
    const p2Id = await ctx.db.insert("providers", { organizationName: "SafeHaven Housing Services", contactName: "Maria Rodriguez", contactEmail: "maria@safehaven.org", contactPhone: "512-555-0102", street: "1500 S Congress Ave", city: "Austin", state: "TX", zip: "78704", serviceCategories: ["Housing", "DomesticViolence"], acceptingReferrals: true, capacity: "Limited", languages: ["English", "Spanish"], hoursOfOperation: "24/7 hotline, office Mon-Fri 9am-5pm", eligibilityNotes: "Priority for families", status: "Active", createdAt: Date.now() });
    const p3Id = await ctx.db.insert("providers", { organizationName: "Central Texas Food Bank", contactName: "James Turner", contactEmail: "james@ctfoodbank.org", contactPhone: "512-555-0103", street: "6500 Metropolis Dr", city: "Austin", state: "TX", zip: "78744", serviceCategories: ["FoodAssistance"], acceptingReferrals: true, capacity: "Available", languages: ["English", "Spanish", "Vietnamese"], hoursOfOperation: "Mon-Sat 9am-4pm", status: "Active", createdAt: Date.now() });
    const p4Id = await ctx.db.insert("providers", { organizationName: "Workforce Solutions Capital Area", contactName: "Karen White", contactEmail: "karen@wfsca.org", contactPhone: "512-555-0104", street: "6505 Airport Blvd", city: "Austin", state: "TX", zip: "78752", serviceCategories: ["Employment", "Education"], acceptingReferrals: true, capacity: "Available", languages: ["English", "Spanish"], hoursOfOperation: "Mon-Fri 8am-5pm", status: "Active", createdAt: Date.now() });
    const p5Id = await ctx.db.insert("providers", { organizationName: "Austin Recovery Center", contactName: "Robert Kim", contactEmail: "robert@austinrecovery.org", contactPhone: "512-555-0105", street: "8402 Cross Park Dr", city: "Austin", state: "TX", zip: "78754", serviceCategories: ["SubstanceAbuse", "MentalHealth"], acceptingReferrals: false, capacity: "Full", languages: ["English"], hoursOfOperation: "Mon-Fri 7am-7pm", eligibilityNotes: "Waitlist 2-3 weeks", status: "Active", createdAt: Date.now() });

    const pcId = await ctx.db.insert("users", { clerkId: "user_pc_001", name: "David Chen", email: "david@hopecommunity.org", role: "ProviderContact", providerId: p1Id, isActive: true, createdAt: Date.now() });
    const viewerId = await ctx.db.insert("users", { clerkId: "user_viewer_001", name: "Patricia Williams", email: "patricia@referrallink.org", role: "Viewer", isActive: true, createdAt: Date.now() });

    // Clients
    const c1Id = await ctx.db.insert("clients", { firstName: "Ana", lastName: "Morales", dateOfBirth: "1985-03-15", phone: "512-555-1001", email: "ana.morales@email.com", street: "1200 E Riverside Dr", city: "Austin", state: "TX", zip: "78741", primaryLanguage: "Spanish", householdSize: 4, incomeLevel: "BelowPoverty", insuranceStatus: "Medicaid", notes: "Single mother, needs housing urgently", status: "Active", assignedCaseManagerId: cm1Id, createdAt: Date.now() });
    const c2Id = await ctx.db.insert("clients", { firstName: "James", lastName: "Thompson", dateOfBirth: "1972-11-08", phone: "512-555-1002", email: "james.t@email.com", street: "3400 Montopolis Dr", city: "Austin", state: "TX", zip: "78744", primaryLanguage: "English", householdSize: 1, incomeLevel: "LowIncome", insuranceStatus: "Uninsured", notes: "Recently lost job", status: "Active", assignedCaseManagerId: cm2Id, createdAt: Date.now() });
    const c3Id = await ctx.db.insert("clients", { firstName: "Linh", lastName: "Nguyen", dateOfBirth: "1990-07-22", phone: "512-555-1003", email: "linh.n@email.com", street: "9200 N Lamar Blvd", city: "Austin", state: "TX", zip: "78753", primaryLanguage: "Vietnamese", householdSize: 3, incomeLevel: "ModerateIncome", insuranceStatus: "Private", notes: "Needs mental health services", status: "Active", assignedCaseManagerId: cm1Id, createdAt: Date.now() });

    // Referrals
    const r1Id = await ctx.db.insert("referrals", { clientId: c1Id, providerId: p2Id, referredById: cm1Id, serviceCategory: "Housing", urgency: "Emergency", status: "Sent", referralDate: "2026-03-10", reasonForReferral: "Client and 3 children facing eviction", clientConsent: true, specialInstructions: "Spanish-speaking case worker preferred", createdAt: Date.now() });
    const r2Id = await ctx.db.insert("referrals", { clientId: c2Id, providerId: p1Id, referredById: cm2Id, serviceCategory: "Healthcare", urgency: "Routine", status: "Accepted", referralDate: "2026-03-05", targetDate: "2026-03-20", reasonForReferral: "Needs primary care physician", clientConsent: true, createdAt: Date.now() });
    const r3Id = await ctx.db.insert("referrals", { clientId: c2Id, providerId: p4Id, referredById: cm2Id, serviceCategory: "Employment", urgency: "Urgent", status: "Draft", referralDate: "2026-03-28", reasonForReferral: "Recently laid off, needs job training", clientConsent: false, createdAt: Date.now() });
    const r4Id = await ctx.db.insert("referrals", { clientId: c3Id, providerId: p1Id, referredById: cm1Id, serviceCategory: "MentalHealth", urgency: "Urgent", status: "InProgress", referralDate: "2026-02-20", targetDate: "2026-03-01", reasonForReferral: "Anxiety and depression, Vietnamese therapist needed", clientConsent: true, createdAt: Date.now() });
    const r5Id = await ctx.db.insert("referrals", { clientId: c1Id, providerId: p3Id, referredById: cm1Id, serviceCategory: "FoodAssistance", urgency: "Routine", status: "Completed", referralDate: "2026-02-01", reasonForReferral: "Family of 4 needs food assistance", clientConsent: true, createdAt: Date.now() });

    // Follow-ups
    await ctx.db.insert("followUps", { referralId: r1Id, followUpDate: "2026-03-13", method: "Phone", contactedBy: cm1Id, outcome: "NoAnswer", notes: "Called SafeHaven, no answer", createdAt: Date.now() });
    await ctx.db.insert("followUps", { referralId: r1Id, followUpDate: "2026-03-14", method: "Email", contactedBy: cm1Id, outcome: "ClientConfirmedAttendance", notes: "SafeHaven confirmed intake for March 18", createdAt: Date.now() });
    await ctx.db.insert("followUps", { referralId: r2Id, followUpDate: "2026-03-08", method: "Phone", contactedBy: cm2Id, outcome: "ServiceInProgress", notes: "Client enrolled in primary care", createdAt: Date.now() });

    // Outcome
    await ctx.db.insert("referralOutcomes", { referralId: r5Id, outcomeDate: "2026-02-28", outcomeStatus: "Successful", servicesProvided: "Food bank enrollment. Family receiving weekly food boxes.", clientSatisfaction: "Satisfied", followUpNeeded: false, completedById: cm1Id, createdAt: Date.now() });
  },
});
