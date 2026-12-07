import { useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../context/LangContext";
import { useAuth, roleHome } from "../context/AuthContext";

export default function Navbar() {
  const { lang, setLang, t } = useLang();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="navbar">
      <div className="logo">
        <div className="logo-icon"><i className="fa-solid fa-house-chimney"></i></div>
        <span>Gram<span className="blue">Connect</span></span>
      </div>

      <nav className={"nav-links" + (open ? " active" : "")} id="navLinks">
        <a href="#home" onClick={close}>{t("nav_home")}</a>
        <a href="#services" onClick={close}>{t("nav_services")}</a>
        <a href="#how" onClick={close}>{t("nav_how")}</a>
        <a href="#about" onClick={close}>{t("nav_about")}</a>
      </nav>

      <div className="nav-actions">
        <div className="language-switch">
          <button type="button" className={"lang-btn" + (lang === "te" ? " active" : "")} onClick={() => setLang("te")}>తెలుగు</button>
          <button type="button" className={"lang-btn" + (lang === "en" ? " active" : "")} onClick={() => setLang("en")}>English</button>
        </div>

        <Link to={user ? roleHome(user.role) : "/login"} className="login-btn">{user ? t("dashboard") : t("login_nav2")}</Link>

        <button type="button" className="menu-btn" aria-label={t("menu")} onClick={() => setOpen(o => !o)}>
          <i className="fa-solid fa-bars"></i>
        </button>
      </div>
    </header>
  );
}
