import { db } from "@/lib/db";
import { getBrand } from "@/lib/brand";
import { requirePortal } from "@/lib/auth";
import { STAFF_ROLES, roleOf, type StaffRole } from "@/lib/permissions";
import { changeTeamRole, inviteTeamMember, removeTeamMember, resendTeamInvite } from "../actions";

export const metadata = { title: "Team" };

const ROLE_KEYS = Object.keys(STAFF_ROLES) as StaffRole[];

export default async function Team({ searchParams }: { searchParams: { done?: string; error?: string } }) {
  const me = await requirePortal("team");
  const brand = await getBrand();
  const team = await db.user.findMany({ where: { brandId: brand.id, role: "BRAND_ADMIN" }, orderBy: { createdAt: "asc" } });

  return (
    <div className="stack">
      {searchParams.done && <div className="notice">{searchParams.done}</div>}
      {searchParams.error && <div className="notice error" role="alert">{searchParams.error}</div>}

      <div className="card stack">
        <h2>Your team</h2>
        <p className="muted" style={{ margin: 0 }}>Everyone who can sign in to this Client portal. Each person only sees the parts their role allows.</p>
        <div className="table-wrap"><table>
          <thead><tr><th>Person</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{team.map(u => {
            const role = roleOf(u);
            const self = u.id === me.id;
            return (
              <tr key={u.id}>
                <td>{u.name || u.email}{u.name && <div className="muted" style={{ fontSize: ".85rem" }}>{u.email}</div>}{self && <div className="muted" style={{ fontSize: ".85rem" }}>You</div>}</td>
                <td>
                  {self ? STAFF_ROLES[role].label : (
                    <form action={changeTeamRole} className="row" style={{ gap: 6, flexWrap: "nowrap" }}>
                      <input type="hidden" name="userId" value={u.id} />
                      <select name="staffRole" defaultValue={role} aria-label={`Role for ${u.email}`}>{ROLE_KEYS.map(k => <option key={k} value={k}>{STAFF_ROLES[k].label}</option>)}</select>
                      <button className="btn ghost small" type="submit">Save</button>
                    </form>
                  )}
                </td>
                <td>{u.passwordHash ? <span className="pill">Active</span> : <span className="pill warn">Invite not used yet</span>}</td>
                <td>{!self && (
                  <span className="row" style={{ gap: 6, flexWrap: "nowrap" }}>
                    <form action={resendTeamInvite}><input type="hidden" name="userId" value={u.id} /><button className="btn ghost small" type="submit">Send invite</button></form>
                    <form action={removeTeamMember}><input type="hidden" name="userId" value={u.id} /><button className="btn ghost small" type="submit">Remove</button></form>
                  </span>
                )}</td>
              </tr>
            );
          })}</tbody>
        </table></div>
      </div>

      <form action={inviteTeamMember} className="card form">
        <h2 className="full">Invite someone</h2>
        <label>Name<input name="name" placeholder="e.g. Priya Fernando" /></label>
        <label>Email<input type="email" name="email" required /></label>
        <label className="full">Role
          <select name="staffRole" defaultValue="AGENT">{ROLE_KEYS.map(k => <option key={k} value={k}>{STAFF_ROLES[k].label}: {STAFF_ROLES[k].about}</option>)}</select>
        </label>
        <p className="muted full" style={{ margin: 0 }}>They get an email with a link straight into the portal, valid for 7 days. Owners, managers and bookings agents get booking emails; finance doesn&apos;t.</p>
        <div className="full"><button className="btn" type="submit">Send invite</button></div>
      </form>

      <div className="card stack">
        <h2>What each role can do</h2>
        <div className="breakdown">{ROLE_KEYS.flatMap(k => [<span key={`${k}-l`}><strong>{STAFF_ROLES[k].label}</strong></span>, <span key={`${k}-a`}>{STAFF_ROLES[k].about}</span>])}</div>
      </div>
    </div>
  );
}
