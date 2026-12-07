import { useLang } from "../context/LangContext";

export default function Timeline({ history }) {
  const { t, ta } = useLang();
  if (!history || !history.length) return <p className="gc-muted">{t("no_history")}</p>;

  return (
    <ul className="gc-timeline">
      {history.map((h, i) => (
        <li key={i}>
          <strong>{ta(h.action)}</strong>
          {h.remarks ? <span className="rem">{h.remarks}</span> : null}
          {h.byName && h.byRole !== "citizen" ? <span className="rem">— {h.byName}</span> : null}
          <time>{new Date(h.date).toLocaleString()}</time>
        </li>
      ))}
    </ul>
  );
}
