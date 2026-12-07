import StaffDashboard from "../components/StaffDashboard";
import { DEPARTMENTS, defaultDeptFor } from "../utils/status";

const RECEIVED = ["Received by Panchayat Office", "Forwarded to Department", "Accepted by Department", "Assigned to Field Staff", "Inspection Scheduled", "In Progress", "Awaiting Department Review", "Resolved"];

const config = {
  titleKey: "pan_title", subKey: "pan_sub", welcomeSubKey: "pan_welcome_sub", badgeKey: "pan_badge",
  listTitleKey: "complaint_mgmt", listSubKey: "pan_mgmt_sub",
  stats: [
    { labelKey: "p_total", color: "blue", hasSub: true, match: () => true },
    { labelKey: "p_await", color: "orange", hasSub: true, match: c => c.status === "Forwarded to Panchayat Office" },
    { labelKey: "p_received", color: "green", hasSub: true, match: c => RECEIVED.includes(c.status) },
    { labelKey: "p_pending", color: "orange", hasSub: true, match: c => c.status !== "Resolved" && !/^Rejected/.test(c.status) },
    { labelKey: "p_resolved", color: "purple", hasSub: true, match: c => c.status === "Resolved" }
  ],
  navFilters: [
    { labelKey: "nav_received", status: "Received by Panchayat Office" },
    { labelKey: "nav_dept", status: "Forwarded to Department" },
    { labelKey: "nav_progress", status: "In Progress" }
  ],
  filterStatuses: ["Forwarded to Panchayat Office", "Received by Panchayat Office", "Forwarded to Department", "In Progress", "Resolved", "Rejected by Panchayat Office"],
  fields: ["id", "citizen", "mobile", "district", "mandal", "village", "ward", "location", "description", "department", "staff", "resolution"],

  getActions(c, { act, confirm, form, t }) {
    if (c.status === "Forwarded to Panchayat Office") {
      return [
        { label: t("accept"), onClick: async () => { if (await confirm(t("accept") + "?")) act(c, "acceptPanchayat"); } },
        { label: t("reject"), danger: true, onClick: async () => {
            const v = await form(t("reject"), [{ id: "reason", label: "reject_reason", type: "textarea", required: true }]);
            if (v) act(c, "rejectPanchayat", { reason: v.reason });
          } }
      ];
    }
    if (c.status === "Received by Panchayat Office") {
      return [{ label: t("fwd_dept"), onClick: async () => {
        const v = await form(t("fwd_dept"), [
          { id: "department", label: "select_dept", type: "select", required: true, value: defaultDeptFor(c.category), options: DEPARTMENTS.map(d => ({ value: d.value, label: t(d.key) })) },
          { id: "remarks", label: "remarks_opt", type: "textarea" }
        ]);
        if (v) act(c, "forwardDepartment", v);
      } }];
    }
    return [];
  }
};

export default function PanchayatDashboard() { return <StaffDashboard config={config} />; }
