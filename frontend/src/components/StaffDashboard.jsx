import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import { useLang } from "../context/LangContext";
import { useUI } from "../context/UIContext";
import { errorText } from "../utils/errors";
import DashboardLayout from "./DashboardLayout";
import ComplaintCard from "./ComplaintCard";
import TimelineDialog from "./TimelineDialog";

// One engine for the Ward, Panchayat and Officer dashboards.
// Each page only supplies its own texts, stat cards, filters and action buttons.
export default function StaffDashboard({ config }) {
  const { t, ts } = useLang();
  const ui = useUI();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const load = useCallback(async (quiet) => {
    try {
      const d = await api.get("/complaints");
      setComplaints(d.complaints);
    } catch (err) {
      if (!quiet) ui.toast(errorText(err, t), "error");
    } finally {
      setLoading(false);
    }
  }, [ui.toast, t]);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    load();
    const timer = setInterval(() => load(true), 30000);     // refresh every 30 seconds
    return () => clearInterval(timer);
  }, [load]);

  // run one workflow action on the server, then refresh
  const act = async (c, action, payload = {}) => {
    try {
      const d = await api.post(`/complaints/${c.complaintId}/action`, { action, ...payload });
      ui.toast(ts(d.complaint.status));
      await load(true);
    } catch (err) {
      ui.toast(errorText(err, t), "error");
      load(true);
    }
  };

  const helpers = { act, confirm: ui.confirm, form: ui.form, t, ts };

  const visible = useMemo(() => {
    const q = search.toLowerCase().trim();
    return complaints.filter(c =>
      (!q || [c.complaintId, c.village, c.category].some(x => String(x || "").toLowerCase().includes(q))) &&
      (filter === "all" || c.status === filter));
  }, [complaints, search, filter]);

  const navItems = [
    { key: "dash", label: t("dashboard"), active: filter === "all", onClick: () => { setFilter("all"); window.scrollTo(0, 0); } },
    ...config.navFilters.map(n => ({ key: n.status, label: t(n.labelKey), active: filter === n.status, onClick: () => { setFilter(n.status); document.getElementById("complaints")?.scrollIntoView({ behavior: "smooth" }); } }))
  ];

  return (
    <DashboardLayout titleKey={config.titleKey} subKey={config.subKey} welcomeSubKey={config.welcomeSubKey} badgeKey={config.badgeKey} navItems={navItems}>
      <section className="stats-grid">
        {config.stats.map(s => (
          <div className={"stat-card " + s.color} key={s.labelKey}>
            <span>{t(s.labelKey)}</span>
            <h2>{complaints.filter(s.match).length}</h2>
            {s.hasSub ? <small>{t(s.labelKey + "_sub")}</small> : null}
          </div>
        ))}
      </section>

      <section className="content-panel" id="complaints">
        <div className="panel-header">
          <div><h2>{t(config.listTitleKey)}</h2><p>{t(config.listSubKey)}</p></div>
          <button className="refresh-btn" onClick={() => load()}>↻ <span>{t("refresh")}</span></button>
        </div>

        <div className="filter-bar">
          <input type="search" value={search} placeholder={t("search_ph")} onChange={e => setSearch(e.target.value)} />
          <select value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="all">{t("all_status")}</option>
            {config.filterStatuses.map(s => <option key={s} value={s}>{ts(s)}</option>)}
          </select>
        </div>

        <div className="complaint-container">
          {loading ? <div className="complaint-card"><p>{t("loading_page")}</p></div>
            : !visible.length ? <div className="complaint-card"><p>{t("no_match")}</p></div>
            : visible.map(c => (
              <ComplaintCard key={c.complaintId} complaint={c} fields={config.fields}
                actions={config.getActions(c, helpers)}
                onTimeline={x => ui.modal(close => <TimelineDialog complaint={x} close={close} />)} />
            ))}
        </div>
      </section>
    </DashboardLayout>
  );
}
