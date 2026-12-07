import { useLang } from "../context/LangContext";
import { STAGES, stageIndex, isRejected } from "../utils/status";

// 8-step bar: Submitted > Ward > Panchayat > Officer > Staff > Inspection > In Progress > Resolved
export default function ProgressTracker({ status }) {
  const { t } = useLang();
  const idx = stageIndex(status);
  const rejected = isRejected(status);

  return (
    <div className={"gc-progress" + (rejected ? " is-rejected" : "")}>
      {STAGES.map((key, i) => {
        const cls = i < idx || (i === idx && status === "Resolved") ? "done" : i === idx ? (rejected ? "stop" : "current") : "";
        return (
          <div className={"gc-step " + cls} key={key}>
            <span className="dot">{cls === "done" ? "✓" : i + 1}</span>
            <small>{t(key)}</small>
          </div>
        );
      })}
    </div>
  );
}
