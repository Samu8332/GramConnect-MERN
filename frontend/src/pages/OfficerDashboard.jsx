import StaffDashboard from "../components/StaffDashboard";

const config = {
  titleKey: "off_title", subKey: "off_sub", welcomeSubKey: "off_welcome_sub", badgeKey: "off_badge",
  listTitleKey: "off_list", listSubKey: "off_list_sub",
  stats: [
    { labelKey: "o_total", color: "blue", match: () => true },
    { labelKey: "o_pending", color: "orange", match: c => c.status === "Forwarded to Department" },
    { labelKey: "o_assigned", color: "purple", match: c => ["Assigned to Field Staff", "Inspection Scheduled"].includes(c.status) },
    { labelKey: "o_progress", color: "orange", match: c => c.status === "In Progress" },
    { labelKey: "o_open", color: "orange", match: c => c.status !== "Resolved" && c.status !== "Rejected by Department" },
    { labelKey: "o_resolved", color: "green", match: c => c.status === "Resolved" }
  ],
  navFilters: [
    { labelKey: "o_pending", status: "Forwarded to Department" },
    { labelKey: "o_assigned", status: "Assigned to Field Staff" },
    { labelKey: "o_progress", status: "In Progress" }
  ],
  filterStatuses: ["Forwarded to Department", "Accepted by Department", "Assigned to Field Staff", "Inspection Scheduled", "In Progress", "Resolved", "Rejected by Department"],
  fields: ["id", "citizen", "mobile", "village", "ward", "location", "description", "department", "remarks", "staff", "staffMobile", "inspDate", "inspTime", "resolution"],

  getActions(c, { act, confirm, form, t }) {
    switch (c.status) {
      case "Forwarded to Department":
        return [
          { label: t("accept"), onClick: async () => { if (await confirm(t("accept") + "?")) act(c, "acceptDepartment"); } },
          { label: t("reject"), danger: true, onClick: async () => {
              const v = await form(t("reject"), [{ id: "reason", label: "reject_reason", type: "textarea", required: true }]);
              if (v) act(c, "rejectDepartment", { reason: v.reason });
            } }
        ];
      case "Accepted by Department":
        return [{ label: t("assign_staff"), onClick: async () => {
          const v = await form(t("assign_staff"), [
            { id: "name", label: "staff_name", required: true },
            { id: "mobile", label: "staff_mobile", type: "tel", required: true, maxlength: 10, pattern: /^[0-9]{10}$/, patternMsg: "err_mobile" }
          ]);
          if (v) act(c, "assignStaff", v);
        } }];
      case "Assigned to Field Staff":
        return [{ label: t("schedule_insp"), onClick: async () => {
          const v = await form(t("schedule_insp"), [
            { id: "date", label: "insp_date", type: "date", required: true },
            { id: "time", label: "insp_time", type: "time", required: true }
          ]);
          if (v) act(c, "scheduleInspection", v);
        } }];
      case "Inspection Scheduled":
        return [{ label: t("start_work"), onClick: async () => { if (await confirm(t("start_work") + "?")) act(c, "startWork"); } }];
      case "In Progress":
      case "Awaiting Department Review":
        return [{ label: "✓ " + t("mark_resolved"), onClick: async () => {
          const v = await form(t("mark_resolved"), [{ id: "notes", label: "f_resolution", type: "textarea", required: true, placeholder: "resolution_ph" }]);
          if (v) act(c, "resolve", { notes: v.notes });
        } }];
      default:
        return [];
    }
  }
};

export default function OfficerDashboard() { return <StaffDashboard config={config} />; }
