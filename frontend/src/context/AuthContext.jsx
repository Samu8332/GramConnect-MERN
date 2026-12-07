
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from "react";

import { api, getToken, setToken } from "../api/client";

const AuthContext = createContext(null);

const IDLE_MS = 30 * 60 * 1000;

export const roleHome = (role) => ({
  superadmin: "/admin",
  ward: "/ward",
  panchayat: "/panchayat",
  officer: "/officer"
})[role] || "/login";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!getToken());
  const [notice, setNotice] = useState("");

  const lastActive = useRef(Date.now());

  const logout = useCallback((reason) => {
    setToken(null);
    setUser(null);

    if (reason) {
      setNotice(reason);
    }
  }, []);

  // Restore login session after page refresh.
  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }

    api.get("/auth/me")
      .then((d) => setUser(d.user))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  // Logout only this tab if its token becomes invalid.
  useEffect(() => {
    const onBad = () => logout("session_expired");

    window.addEventListener("gc:unauthorized", onBad);

    return () => {
      window.removeEventListener("gc:unauthorized", onBad);
    };
  }, [logout]);

  // Idle timeout applies only to this tab.
  useEffect(() => {
    if (!user) return undefined;

    const touch = () => {
      lastActive.current = Date.now();
    };

    const events = [
      "click",
      "keydown",
      "mousemove",
      "touchstart"
    ];

    events.forEach((event) => {
      window.addEventListener(event, touch, { passive: true });
    });

    const timer = setInterval(() => {
      if (Date.now() - lastActive.current > IDLE_MS) {
        logout("session_idle");
      }
    }, 30000);

    return () => {
      events.forEach((event) => {
        window.removeEventListener(event, touch);
      });

      clearInterval(timer);
    };
  }, [user, logout]);

  // Login current tab only.
  const login = async (identifier, password) => {
    const d = await api.post("/auth/login", {
      identifier,
      password
    });

    setToken(d.token);

    lastActive.current = Date.now();

    setNotice("");
    setUser(d.user);

    return d.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        notice,
        clearNotice: () => setNotice("")
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
