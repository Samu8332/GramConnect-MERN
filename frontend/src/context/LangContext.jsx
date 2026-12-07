import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { DICT, STATUS_TE, ACTION_TE } from "../i18n/dictionary";

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem("gcLang") || "te");

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem("gcLang", lang);
  }, [lang]);

  const value = useMemo(() => ({
    lang,
    setLang: setLangState,
    t: key => (DICT[lang] && DICT[lang][key]) || DICT.en[key] || key,       // UI text
    ts: status => (lang === "te" ? STATUS_TE[status] || status : status),   // complaint status
    ta: action => (lang === "te" ? ACTION_TE[action] || action : action),   // timeline action
    L: (en, te) => (lang === "te" ? te : en)                                // inline English/Telugu pair
  }), [lang]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
