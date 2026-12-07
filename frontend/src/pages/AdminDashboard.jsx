import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import { useLang } from "../context/LangContext";
import { useUI } from "../context/UIContext";
import { errorText } from "../utils/errors";
import { ALL_STATUSES, CATEGORY_KEYS, deptLabelKey } from "../utils/status";
import DashboardLayout from "../components/DashboardLayout";
import StatusBadge from "../components/StatusBadge";
import TimelineDialog from "../components/TimelineDialog";

function Bar({ label, value, total, cls }) {
  const pct = total ? Math.round((value * 100) / total) : 0;
  return (
    <div className="flow-row">
      <span className="flow-label">{label}</span>
      <div className="flow-track"><div className={"flow-fill " + (cls || "")} style={{ width: pct + "%" }} /></div>
      <b className="flow-num">{value}</b>
    </div>
  );
}

// Super Admin: approve accounts, manage users, monitor every complaint
export default function AdminDashboard() {
  const { t, ts } = useLang();
  const ui = useUI();
  const [section, setSection] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const loadAll = useCallback(async () => {
    try {
      const [o, u, c] = await Promise.all([api.get("/admin/overview"), api.get("/admin/users"), api.get("/admin/complaints")]);
      setOverview(o); setUsers(u.users); setComplaints(c.complaints);
    } catch (err) { ui.toast(errorText(err, t), "error"); }
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    loadAll();
    const timer = setInterval(loadAll, 30000);
    return () => clearInterval(timer);
  }, [loadAll]);

  const setUserStatus = async (id, st) => {
    try { await api.patch(`/admin/users/${id}/status`, { status: st }); ui.toast(t("acc_" + st)); loadAll(); }
    catch (err) { ui.toast(errorText(err, t), "error"); }
  };

  const deleteUser = async id => {
    if (!(await ui.confirm(t("confirm_delete_user")))) return;
    try { await api.del("/admin/users/" + id); loadAll(); }
    catch (err) { ui.toast(errorText(err, t), "error"); }
  };

  const exportCsv = async () => {
    try {
      const res = await api.raw("/admin/export.csv");
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url; a.download = "gramconnect-complaints.csv"; a.click();
      URL.revokeObjectURL(url);
    } catch (err) { ui.toast(errorText(err, t), "error"); }
  };

  const areaOf = u => {
    if (u.role === "officer") return [t(deptLabelKey(u.department) || "dep_general"), u.district].filter(Boolean).join(" · ");
    if (u.role === "ward") return [u.village, t("f_ward") + " " + u.wardNumber, u.mandal].filter(Boolean).join(" · ");
    return [u.village, u.mandal, u.district].filter(Boolean).join(" · ");
  };

  const pending = users.filter(u => u.status === "pending");
  const o = overview;
  const visible = complaints.filter(c =>
    (!search.trim() || [c.complaintId, c.village, c.category, c.name].some(x => String(x || "").toLowerCase().includes(search.toLowerCase().trim()))) &&
    (status === "all" || c.status === status));

  const navItems = [
    ["overview", "nav_overview"], ["approvals", "nav_approvals"], ["users", "nav_users"], ["monitor", "nav_monitor"], ["all", "nav_all"]
  ].map(([key, labelKey]) => ({ key, label: t(labelKey), active: section === key, badge: key === "approvals" && pending.length ? pending.length : 0, onClick: () => { setSection(key); window.scrollTo(0, 0); } }));

  return (
    <DashboardLayout titleKey="adm_title" subKey="adm_sub" welcomeSubKey="adm_welcome_sub" badgeKey="adm_badge" navItems={navItems}>

      {section === "overview" && o ? (
        <>
          <section className="stats-grid">
            <div className="stat-card blue"><span>{t("s_total")}</span><h2>{o.totals.total}</h2><small>{t("lvl_citizen")}</small></div>
            <div className="stat-card orange"><span>{t("p_pending")}</span><h2>{o.totals.open}</h2><small>{t("p_pending_sub")}</small></div>
            <div className="stat-card green"><span>{t("s_resolved")}</span><h2>{o.totals.resolved}</h2><small>{t("s_resolved_sub")}</small></div>
            <div className="stat-card purple"><span>{t("s_rejected")}</span><h2>{o.totals.rejected}</h2><small>{t("s_rejected_sub")}</small></div>
            <div className="stat-card blue"><span>{t("a_users")}</span><h2>{o.users.total}</h2><small>{t("a_users_sub")}</small></div>
            <div className="stat-card orange"><span>{t("a_waiting")}</span><h2>{o.users.pending}</h2><small>{t("a_waiting_sub")}</small></div>
          </section>
          <section className="content-panel">
            <div className="panel-header"><div><h2>{t("flow_title")}</h2><p>{t("flow_sub")}</p></div></div>
            <Bar label={t("lvl_citizen")} value={o.totals.total} total={o.totals.total} />
            <Bar label={t("lvl_ward")} value={o.levels.ward} total={o.totals.total} cls="orange" />
            <Bar label={t("lvl_pan")} value={o.levels.panchayat} total={o.totals.total} cls="purple" />
            <Bar label={t("lvl_dept")} value={o.levels.department} total={o.totals.total} cls="blue" />
            <Bar label={t("lvl_done")} value={o.levels.resolved} total={o.totals.total} cls="green" />
            <Bar label={t("lvl_rej")} value={o.levels.rejected} total={o.totals.total} cls="red" />
          </section>
        </>
      ) : null}

      {section === "approvals" ? (
        <section className="content-panel">
          <div className="panel-header"><div><h2>{t("approvals_title")}</h2><p>{t("approvals_sub")}</p></div></div>
          {!pending.length ? <p className="gc-muted">{t("no_approvals")}</p> : pending.map(u => (
            <div className="complaint-card" key={u.id}>
              <h3>{u.name} <span className="gc-badge new">{t("role_" + u.role)}</span></h3>
              <p><strong>{t("th_mobile")}:</strong> {u.mobile} {u.email ? "· " + u.email : ""}</p>
              <p><strong>{t("th_area")}:</strong> {areaOf(u)}</p>
              {u.designation ? <p><strong>{t("reg_designation")}:</strong> {u.designation}</p> : null}
              <p><strong>{t("th_registered")}:</strong> {new Date(u.createdAt).toLocaleString()}</p>
              <div className="complaint-actions">
                <button onClick={() => setUserStatus(u.id, "approved")}>✓ {t("approve")}</button>
                <button className="reject-btn" onClick={() => setUserStatus(u.id, "rejected")}>✕ {t("reject")}</button>
              </div>
            </div>
          ))}
        </section>
      ) : null}

      {section === "users" ? (
        <section className="content-panel">
          <div className="panel-header"><div><h2>{t("users_title")}</h2><p>{t("users_sub")}</p></div></div>
          <div className="table-wrap">
            <table className="gc-table">
              <thead><tr><th>{t("th_name")}</th><th>{t("th_role")}</th><th>{t("th_mobile")}</th><th>{t("th_area")}</th><th>{t("th_status")}</th><th>{t("th_action")}</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>{u.name}</td><td>{t("role_" + u.role)}</td><td>{u.mobile}</td><td>{areaOf(u)}</td>
                    <td><span className={"gc-badge " + ({ approved: "done", pending: "new" }[u.status] || "rejected")}>{t("acc_" + u.status)}</span></td>
                    <td>
                      {u.status === "approved"
                        ? <button className="mini warn" onClick={() => setUserStatus(u.id, "suspended")}>{t("suspend")}</button>
                        : <button className="mini" onClick={() => setUserStatus(u.id, "approved")}>{t(u.status === "pending" ? "approve" : "reactivate")}</button>}
                      {" "}<button className="mini warn" onClick={() => deleteUser(u.id)}>{t("delete")}</button>
                    </td>
                  </tr>
                ))}
                {!users.length ? <tr><td colSpan={6} className="gc-muted">—</td></tr> : null}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {section === "monitor" && o ? (
        <>
          <section className="content-panel">
            <div className="panel-header"><div><h2>{t("by_cat")}</h2></div></div>
            {Object.keys(o.byCategory).length
              ? Object.entries(o.byCategory).map(([k, v]) => <Bar key={k} label={CATEGORY_KEYS[k] ? t(CATEGORY_KEYS[k]) : k} value={v} total={o.totals.total} />)
              : <p className="gc-muted">—</p>}
          </section>
          <section className="content-panel">
            <div className="panel-header"><div><h2>{t("by_village")}</h2></div></div>
            <div className="table-wrap">
              <table className="gc-table">
                <thead><tr><th>{t("th_village")}</th><th>{t("f_mandal")}</th><th>{t("th_total")}</th><th>{t("th_open")}</th><th>{t("th_done")}</th></tr></thead>
                <tbody>
                  {o.villages.map((v, i) => <tr key={i}><td>{v.village}</td><td>{v.mandal}</td><td>{v.total}</td><td>{v.open}</td><td>{v.resolved}</td></tr>)}
                  {!o.villages.length ? <tr><td colSpan={5} className="gc-muted">—</td></tr> : null}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}

      {section === "all" ? (
        <section className="content-panel">
          <div className="panel-header">
            <div><h2>{t("all_title")}</h2><p>{t("all_sub")}</p></div>
            <button className="refresh-btn" onClick={exportCsv}>⬇ <span>{t("export_csv")}</span></button>
          </div>
          <div className="filter-bar">
            <input type="search" value={search} placeholder={t("search_ph")} onChange={e => setSearch(e.target.value)} />
            <select value={status} onChange={e => setStatus(e.target.value)}>
              <option value="all">{t("all_status")}</option>
              {ALL_STATUSES.map(s => <option key={s} value={s}>{ts(s)}</option>)}
            </select>
          </div>
          <div className="table-wrap">
            <table className="gc-table">
              <thead><tr><th>{t("f_id")}</th><th>{t("f_category")}</th><th>{t("f_village")}</th><th>{t("f_dept")}</th><th>{t("f_status")}</th><th>{t("th_action")}</th></tr></thead>
              <tbody>
                {visible.map(c => (
                  <tr key={c.complaintId}>
                    <td>{c.complaintId}</td><td>{c.category}</td><td>{c.village}</td>
                    <td>{c.departmentName ? t(deptLabelKey(c.departmentName) || "dep_general") : "—"}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td><button className="mini" onClick={() => ui.modal(close => <TimelineDialog complaint={c} close={close} />)}>{t("view_timeline")}</button></td>
                  </tr>
                ))}
                {!visible.length ? <tr><td colSpan={6} className="gc-muted">{t("no_match")}</td></tr> : null}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </DashboardLayout>
  );
}
