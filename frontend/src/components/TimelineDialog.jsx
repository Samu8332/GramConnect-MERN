import { useLang } from "../context/LangContext";
import ProgressTracker from "./ProgressTracker";
import Timeline from "./Timeline";
import StatusBadge from "./StatusBadge";

// Content of the "View Timeline" pop-up (used with useUI().modal)
export default function TimelineDialog({ complaint, close }) {
  const { t } = useLang();
  return (
    <>
      <h3>{t("timeline")} — {complaint.complaintId}</h3>
      <p className="gc-modal-text"><StatusBadge status={complaint.status} /> {complaint.category} · {complaint.village}</p>
      <ProgressTracker status={complaint.status} />
      <Timeline history={complaint.history} />
      <div className="gc-modal-actions"><button className="gc-btn" onClick={close}>{t("close")}</button></div>
    </>
  );
}
