import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth, roleHome } from "../context/AuthContext";
import { useLang } from "../context/LangContext";
import { errorText } from "../utils/errors";
import AuthShell from "../components/AuthShell";

export default function Login() {
  const { t } = useLang();
  const { user, login, notice, clearNotice } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState(null);       // translated at render time
  const [busy, setBusy] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);

  useEffect(() => { api.get("/auth/setup-status").then(d => setNeedsSetup(d.needsSetup)).catch(() => {}); }, []);

  if (user) return <Navigate to={roleHome(user.role)} replace />;

  const submit = async e => {
    e.preventDefault();
    clearNotice();
    setBusy(true); setError(null);
    try {
      const u = await login(identifier.trim(), password);
      navigate(roleHome(u.role), { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <h1>{t("login_title")}</h1>
      <p className="sub">{t("login_sub")}</p>

      <form onSubmit={submit} noValidate>
        <label htmlFor="loginId">{t("login_id")}</label>
        <input id="loginId" type="text" autoComplete="username" value={identifier} onChange={e => setIdentifier(e.target.value)} />

        <label htmlFor="loginPw">{t("login_pw")}</label>
        <div className="pw-box">
          <input id="loginPw" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
          <button type="button" onClick={() => setShow(s => !s)}>{t(show ? "hide" : "show")}</button>
        </div>

        <button className="auth-btn" type="submit" disabled={busy}>{busy ? t("sending") : t("login_btn")}</button>
        {error ? <div className="auth-msg error" role="alert">{errorText(error, t)}</div> : null}
        {!error && notice ? <div className="auth-msg error" role="alert">{t(notice === "session_idle" ? "session_idle" : "session_expired")}</div> : null}
      </form>

      <div className="auth-links">
        <span>{t("no_account")} <Link to="/register">{t("register_link")}</Link></span>
        {needsSetup ? <Link to="/setup">{t("setup_link")}</Link> : null}
        <Link to="/">{t("back_home")}</Link>
      </div>
    </AuthShell>
  );
}
