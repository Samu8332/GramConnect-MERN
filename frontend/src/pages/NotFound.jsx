import { Link } from "react-router-dom";
import { useLang } from "../context/LangContext";
import AuthShell from "../components/AuthShell";

export default function NotFound() {
  const { t } = useLang();
  return (
    <AuthShell>
      <h1>404</h1>
      <p className="sub">{t("not_found_title")}</p>
      <div className="auth-links"><Link to="/">{t("go_home")}</Link></div>
    </AuthShell>
  );
}
