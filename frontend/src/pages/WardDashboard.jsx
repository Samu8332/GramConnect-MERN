import StaffDashboard from "../components/StaffDashboard";

const WARD_ONLY = ["Pending Ward Review", "Verified", "Rejected by Ward Member"];

const config = {
  titleKey: "ward_title", subKey: "ward_sub", welcomeSubKey: "ward_welcome_sub", badgeKey: "ward_badge",
  listTitleKey: "complaint_mgmt", listSubKey: "ward_mgmt_sub",
  stats: [
    { labelKey: "s_total", color: "blue", hasSub: true, match: () => true },
    { labelKey: "s_pending", color: "orange", hasSub: true, match: c => c.status === "Pending Ward Review" },
    { labelKey: "s_verified", color: "green", hasSub: true, match: c => c.status === "Verified" },
    { labelKey: "s_forwarded", color: "purple", hasSub: true, match: c => !WARD_ONLY.includes(c.status) },
    { labelKey: "s_resolved", color: "green", hasSub: true, match: c => c.status === "Resolved" },
    { labelKey: "s_rejected", color: "orange", hasSub: true, match: c => /^Rejected/.test(c.status) }
  ],
  navFilters: [
    { labelKey: "nav_pending", status: "Pending Ward Review" },
    { labelKey: "nav_verified", status: "Verified" },
    { labelKey: "nav_forwarded", status: "Forwarded to Panchayat Office" }
  ],
  filterStatuses: ["Pending Ward Review", "Verified", "Rejected by Ward Member", "Forwarded to Panchayat Office", "Resolved"],
  fields: ["id", "citizen", "mobile", "district", "mandal", "village", "ward", "location", "description", "department", "staff"],

  getActions(c, { act, confirm, form, t }) {
    if (c.status === "Pending Ward Review") {
      return [
        { label: "✓ " + t("verify"), onClick: async () => { if (await confirm(t("verify") + "?")) act(c, "verify"); } },
        { label: "✕ " + t("reject"), danger: true, onClick: async () => {
            const v = await form(t("reject"), [{ id: "reason", label: "reject_reason", type: "textarea", required: true }]);
            if (v) act(c, "rejectWard", { reason: v.reason });
          } }
      ];
    }
    if (c.status === "Verified") {
      return [{ label: t("forward_pan"), onClick: async () => { if (await confirm(t("forward_pan") + "?")) act(c, "forwardPanchayat"); } }];
    }
    return [];
  }
};

export default function WardDashboard() { return <StaffDashboard config={config} />; }
