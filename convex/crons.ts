import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.daily(
  "expire sent referrals",
  { hourUTC: 8, minuteUTC: 0 },
  internal.referrals.expireSentReferrals
);

export default crons;
