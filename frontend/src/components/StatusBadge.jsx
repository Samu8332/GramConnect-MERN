import { useLang } from "../context/LangContext";
import { statusClass } from "../utils/status";

export default function StatusBadge({ status }) {
  const { ts } = useLang();
  return <span className={"gc-badge " + statusClass(status)}>{ts(status)}</span>;
}
