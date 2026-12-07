import { useLang } from "../context/LangContext";

export default function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-toggle">
      <button type="button" className={lang === "te" ? "active" : ""} onClick={() => setLang("te")}>తెలుగు</button>
      <button type="button" className={lang === "en" ? "active" : ""} onClick={() => setLang("en")}>English</button>
    </div>
  );
}
