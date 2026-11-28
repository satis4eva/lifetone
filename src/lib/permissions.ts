// Brand team roles and what each can see in the Client portal. Pure, so it can be unit-tested.

export const FEATURES = ["overview", "bookings", "quotes", "fleet", "listings", "payouts", "reports", "emails", "updates", "settings", "team"] as const;
export type Feature = (typeof FEATURES)[number];

export const STAFF_ROLES = {
  OWNER: { label: "Owner", about: "Everything, including settings, payouts, reports and the team." },
  MANAGER: { label: "Manager", about: "Bookings, quotes, listings, fleet and rates, guest emails and updates. No payouts, settings or team." },
  AGENT: { label: "Bookings agent", about: "Bookings, quotes and messages with guests only." },
  FINANCE: { label: "Finance", about: "Payouts and reports only." },
} as const;
export type StaffRole = keyof typeof STAFF_ROLES;
export const isStaffRole = (s: string): s is StaffRole => s in STAFF_ROLES;

const ROLE_FEATURES: Record<StaffRole, readonly Feature[]> = {
  OWNER: FEATURES,
  MANAGER: ["overview", "bookings", "quotes", "fleet", "listings", "emails", "updates"],
  AGENT: ["overview", "bookings", "quotes"],
  FINANCE: ["payouts", "reports"],
};

/** Existing admins have no role stored: they are owners. */
export const roleOf = (u: { staffRole?: string | null }): StaffRole => (u.staffRole && isStaffRole(u.staffRole) ? u.staffRole : "OWNER");
export const can = (role: StaffRole, f: Feature) => ROLE_FEATURES[role].includes(f);

/** Roles that get booking, quote and application emails. */
export const getsBookingEmails = (role: StaffRole) => role !== "FINANCE";

export const FEATURE_TAB: Record<Feature, [string, string]> = {
  overview: ["/portal", "Overview"], bookings: ["/portal/bookings", "Bookings"], quotes: ["/portal/quotes", "Quotes"],
  fleet: ["/portal/fleet", "Fleet & rates"], listings: ["/portal/listings", "Listings"], payouts: ["/portal/payouts", "Payouts"],
  reports: ["/portal/reports", "Reports"], emails: ["/portal/emails", "Guest emails"], updates: ["/portal/updates", "Updates"],
  settings: ["/portal/settings", "Brand settings"], team: ["/portal/team", "Team"],
};

/** Where to send someone who opens a page their role can't see. */
export const homeFor = (role: StaffRole) => FEATURE_TAB[ROLE_FEATURES[role][0]][0];
