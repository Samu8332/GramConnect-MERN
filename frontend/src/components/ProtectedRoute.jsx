import { Navigate } from "react-router-dom";
import { useAuth, roleHome } from "../context/AuthContext";
import { useLang } from "../context/LangContext";

// Only logged-in users with one of the allowed roles can see the page
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const { t } = useLang();

  if (loading) return <div className="page-loading">{t("loading_page")}</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to={roleHome(user.role)} replace />;
  return children;
}
