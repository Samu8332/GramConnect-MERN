import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LangContext";
import { deptLabelKey } from "../utils/status";
import LangToggle from "./LangToggle";

const initials = name => String(name || "?").trim().split(/\s+/).slice(0, 2).map(p => p[0]).join("").toUpperCase();

// Sidebar + top bar + welcome banner shared by all four dashboards
export default function DashboardLayout({ titleKey, subKey, welcomeSubKey, badgeKey, navItems, children }) {
  const { user, logout } = useAuth();
  const { t } = useLang();

  const area = user.role === "officer" ? t(deptLabelKey(user.department) || "dep_general")
    : user.role === "ward" ? `${user.village} · ${t("f_ward")} ${user.wardNumber}`
    : user.role === "panchayat" ? user.village : "";

  return (
    <div className="dash-root">
      <div className="dashboard-layout">
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-icon">G</div>
            <div><h2>GramConnect</h2><small>{t("brand_sub")}</small></div>
          </div>

          <div className="profile">
            <div className="avatar">{initials(user.name)}</div>
            <div>
              <strong>{user.name}</strong>
              <small>{t("role_" + user.role)}</small>
              {area ? <small className="area">{area}</small> : null}
            </div>
          </div>

          <p className="menu-label">{t("main_menu")}</p>
          <nav className="sidebar-nav">
            {navItems.map(n => (
              <a href="#" key={n.key} className={n.active ? "active" : ""} onClick={e => { e.preventDefault(); n.onClick(); }}>
                <span>{n.label}</span>{n.badge ? <b className="nav-count">{n.badge}</b> : null}
              </a>
            ))}
          </nav>

          <div className="sidebar-bottom">
            <Link to="/">{t("back_website")}</Link>
            <a href="#" onClick={e => { e.preventDefault(); logout(); }}>{t("logout")}</a>
          </div>
        </aside>

        <main className="main-content">
          <header className="topbar">
            <div><h1>{t(titleKey)}</h1><p>{t(subKey)}</p></div>
            <div className="topbar-right"><LangToggle /><div className="top-user">{initials(user.name)}</div></div>
          </header>

          <section className="welcome">
            <div><h2>{t("ward_welcome")}, {user.name}!</h2><p>{t(welcomeSubKey)}</p></div>
            <span className="role-badge">{t(badgeKey)}</span>
          </section>

          {children}

          <footer className="dashboard-footer">{t("footer")}</footer>
        </main>
      </div>
    </div>
  );
}
