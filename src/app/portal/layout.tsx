import Link from "next/link";
import { requireBrandAdmin } from "@/lib/auth";
import { FEATURES, FEATURE_TAB, STAFF_ROLES, can, roleOf } from "@/lib/permissions";
import { getBrand } from "@/lib/brand";

export const dynamic = "force-dynamic";


export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const [user, brand] = await Promise.all([requireBrandAdmin(), getBrand()]);
  const role = roleOf(user);
  // Each person sees only the tabs their role allows; Fleet & rates only for coach hire brands.
  const tabs = FEATURES.filter(f => can(role, f) && (f !== "fleet" || brand.businessType === "COACH")).map(f => FEATURE_TAB[f]);
  return (
    <div className="stack">
      <div><h1>{brand.name} client portal</h1><p className="muted" style={{ margin: "4px 0 0" }}>Signed in as {user.email} · {STAFF_ROLES[role].label}</p></div>
      <nav className="subnav" aria-label="Portal">{tabs.map(([href, label]) => <Link key={href} className="chip" href={href}>{label}</Link>)}</nav>
      {children}
    </div>
  );
}
