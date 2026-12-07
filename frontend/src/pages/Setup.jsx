import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useLang } from "../context/LangContext";
import { errorText } from "../utils/errors";
import AuthShell from "../components/AuthShell";

// One-time Super Admin creation. The backend refuses it once a Super Admin exists
// and requires the SETUP_KEY from the backend .env file.
export default function Setup() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [needsSetup, setNeedsSetup] = useState(null);
  const [f, setF] = useState({ setupKey: "", name: "", mobile: "", email: "", password: "", password2: "" });
  const [msg, setMsg] = useState(null);           // {type, text}
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  useEffect(() => { api.get("/auth/setup-status").then(d => setNeedsSetup(d.needsSetup)).catch(e => setMsg({ type: "error", text: errorText(e, t) })); }, []);   // eslint-disable-line

  const submit = async e => {
    e.preventDefault();
    if (f.password !== f.password2) return setMsg({ type: "error", text: t("err_pw_match") });
    setBusy(true); setMsg(null);
    try {
      await api.post("/auth/setup", { setupKey: f.setupKey, name: f.name, mobile: f.mobile, email: f.email, password: f.password });
      setMsg({ type: "ok", text: t("setup_done") });
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setMsg({ type: "error", text: errorText(err, t) });
    } finally { setBusy(false); }
  };

  return (
    <AuthShell>
      <h1>{t("setup_title")}</h1>
      <p className="sub">{t("setup_sub")}</p>

      {needsSetup === false ? <div className="auth-msg error">{t("setup_closed")}</div> : (
        <form onSubmit={submit} noValidate>
          <label htmlFor="sKey">{t("setup_key")}</label>
          <input id="sKey" type="password" value={f.setupKey} onChange={e => set("setupKey", e.target.value)} />
          <label htmlFor="sName">{t("reg_name")}</label>
          <input id="sName" type="text" autoComplete="name" value={f.name} onChange={e => set("name", e.target.value)} />
          <label htmlFor="sMobile">{t("reg_mobile")}</label>
          <input id="sMobile" type="tel" maxLength={10} value={f.mobile} onChange={e => set("mobile", e.target.value.replace(/\D/g, ""))} />
          <label htmlFor="sEmail">{t("reg_email")}</label>
          <input id="sEmail" type="email" value={f.email} onChange={e => set("email", e.target.value)} />
          <label htmlFor="sPw">{t("reg_pw")}</label>
          <input id="sPw" type="password" autoComplete="new-password" value={f.password} onChange={e => set("password", e.target.value)} />
          <label htmlFor="sPw2">{t("reg_pw2")}</label>
          <input id="sPw2" type="password" autoComplete="new-password" value={f.password2} onChange={e => set("password2", e.target.value)} />
          <button className="auth-btn" type="submit" disabled={busy}>{busy ? t("sending") : t("setup_btn")}</button>
          {msg ? <div className={"auth-msg " + msg.type} role="alert">{msg.text}</div> : null}
        </form>
      )}

      <div className="auth-links"><Link to="/login">{t("login_link")}</Link></div>
    </AuthShell>
  );
}
