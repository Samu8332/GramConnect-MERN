export const STAGES = ["stage_submitted", "stage_ward", "stage_pan", "stage_dept", "stage_staff", "stage_insp", "stage_work", "stage_done"];

const MAP = {
  "Pending Ward Review": 0, "Rejected by Ward Member": 0,
  "Verified": 1, "Forwarded to Panchayat Office": 1, "Rejected by Panchayat Office": 1,
  "Received by Panchayat Office": 2, "Forwarded to Department": 2, "Rejected by Department": 2,
  "Accepted by Department": 3, "Assigned to Field Staff": 4, "Inspection Scheduled": 5,
  "In Progress": 6, "Awaiting Department Review": 6, "Resolved": 7
};

export const stageIndex = status => MAP[status] ?? 0;
export const isRejected = status => /^Rejected/.test(status);

export function statusClass(status) {
  if (status === "Resolved") return "done";
  if (isRejected(status)) return "rejected";
  if (status === "Pending Ward Review") return "new";
  return "active";
}

export const ALL_STATUSES = [
  "Pending Ward Review", "Verified", "Rejected by Ward Member", "Forwarded to Panchayat Office", "Received by Panchayat Office",
  "Rejected by Panchayat Office", "Forwarded to Department", "Accepted by Department", "Rejected by Department", "Assigned to Field Staff",
  "Inspection Scheduled", "In Progress", "Awaiting Department Review", "Resolved"
];

export const DEPARTMENTS = [
  { value: "Roads & Buildings", key: "dep_roads", categories: ["Road Problems"] },
  { value: "Rural Water Supply", key: "dep_water", categories: ["Water Supply"] },
  { value: "Electricity Department", key: "dep_electric", categories: ["Electricity"] },
  { value: "Sanitation & Health", key: "dep_sanitation", categories: ["Sanitation"] },
  { value: "General Administration", key: "dep_general", categories: ["Other"] }
];

export const deptLabelKey = value => (DEPARTMENTS.find(d => d.value === value) || {}).key;
export const defaultDeptFor = category => (DEPARTMENTS.find(d => d.categories.includes(category)) || DEPARTMENTS[4]).value;

export const CATEGORY_KEYS = { "Road Problems": "cat_Road", "Water Supply": "cat_Water", "Electricity": "cat_Elec", "Sanitation": "cat_San", "Other": "cat_Other" };
