import { db } from "./db";
import { createLoginToken } from "./auth";
import { sendEmail } from "./email";
import { STAFF_ROLES, roleOf } from "./permissions";

/**
 * Emails a brand admin a sign-in link (valid 7 days) to their Client portal on the brand's own site.
 * Returns false when the brand has no web address yet.
 */
export async function inviteBrandAdmin(brandId: string, userId: string, invitedBy?: string): Promise<boolean> {
  const brand = await db.brand.findUnique({ where: { id: brandId } });
  const user = await db.user.findFirst({ where: { id: userId, brandId, role: "BRAND_ADMIN" } });
  const site = brand?.domains.find(d => d !== "localhost" && !d.endsWith(".localhost"));
  if (!brand || !user || !site) return false;
  const next = user.passwordHash ? "/portal" : "/account/password?next=/portal";
  const token = await createLoginToken(user.id, next, 7 * 24 * 60);
  await sendEmail(brand, {
    to: user.email,
    subject: `${brand.name}: your Client portal is ready`,
    text: [
      `Hello,`,
      ``,
      `${invitedBy ? `${invitedBy} has added you` : "You've been added"} to the ${brand.name} team as ${STAFF_ROLES[roleOf(user)].label}: ${STAFF_ROLES[roleOf(user)].about}`,
      ``,
      `Open your portal (this link works once and expires in 7 days${user.passwordHash ? "" : "; you'll choose a password first"}):`,
      `https://${site}/auth/verify?token=${token}`,
      ``,
      `After that, sign in any time at https://${site}/signin with this email address.`,
    ].join("\n"),
  });
  return true;
}

