import { FILE_BASE } from "../api/client";
import { useLang } from "../context/LangContext";
import { deptLabelKey } from "../utils/status";
import ProgressTracker from "./ProgressTracker";
import StatusBadge from "./StatusBadge";

// which field -> [label key, value getter]
const FIELD_MAP = {
  id: ["f_id", c => c.complaintId], citizen: ["f_citizen", c => c.name], mobile: ["f_mobile", c => c.mobile],
  district: ["f_district", c => c.district], mandal: ["f_mandal", c => c.mandal], village: ["f_village", c => c.village],
  ward: ["f_ward", c => c.wardNumber], location: ["f_location", c => c.complaintLocation], description: ["f_description", c => c.description],
  department: ["f_dept", (c, t) => (c.departmentName ? t(deptLabelKey(c.departmentName) || "dep_general") : "")],
  remarks: ["f_remarks", c => c.departmentRemarks], staff: ["f_staff", c => c.fieldStaffName], staffMobile: ["f_staff_mobile", c => c.fieldStaffMobile],
  inspDate: ["f_insp_date", c => c.inspectionDate], inspTime: ["f_insp_time", c => c.inspectionTime], resolution: ["f_resolution", c => c.resolutionNotes]
};

export default function ComplaintCard({ complaint: c, fields, actions, onTimeline }) {
  const { t } = useLang();
  const reason = c.rejectionReason || c.departmentRejectionReason;

  return (
    <div className="complaint-card">
      <h3>{c.category}</h3>
      {fields.map(f => {
        const [label, get] = FIELD_MAP[f];
        const value = get(c, t);
        return value ? <p key={f}><strong>{t(label)}:</strong> {value}</p> : null;
      })}
      {c.photo ? <p><a href={FILE_BASE + c.photo} target="_blank" rel="noreferrer">📷 {t("c_photo")}</a></p> : null}

      <ProgressTracker status={c.status} />
      <p><strong>{t("f_status")}:</strong> <StatusBadge status={c.status} /></p>
      {reason ? <p><strong>{t("f_reason")}:</strong> {reason}</p> : null}

      <div className="complaint-actions">
        {actions.map(a => (
          <button key={a.label} className={a.danger ? "reject-btn" : ""} onClick={a.onClick}>{a.label}</button>
        ))}
        <button className="ghost-btn" onClick={() => onTimeline(c)}>{t("view_timeline")}</button>
      </div>
    </div>
  );
}
