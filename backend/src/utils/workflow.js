// =============================================================
// GramConnect complaint workflow (pure logic, no database code)
// Every status change in the system goes through applyAction().
// Citizen -> Ward -> Panchayat -> Officer/Department -> Staff -> Resolved
// =============================================================
const AppError = require("./AppError");
const { MOBILE_RE, clean } = require("./validators");

const DEPARTMENTS = [
  "Roads & Buildings",
  "Rural Water Supply",
  "Electricity Department",
  "Sanitation & Health",
  "General Administration"
];

const CATEGORIES = ["Road Problems", "Water Supply", "Electricity", "Sanitation", "Other"];

const CATEGORY_DEPARTMENT = {
  "Road Problems": "Roads & Buildings",
  "Water Supply": "Rural Water Supply",
  "Electricity": "Electricity Department",
  "Sanitation": "Sanitation & Health",
  "Other": "General Administration"
};

const STATUSES = [
  "Pending Ward Review", "Verified", "Rejected by Ward Member",
  "Forwarded to Panchayat Office", "Received by Panchayat Office", "Rejected by Panchayat Office",
  "Forwarded to Department", "Accepted by Department", "Rejected by Department",
  "Assigned to Field Staff", "Inspection Scheduled", "In Progress", "Awaiting Department Review", "Resolved"
];

// Statuses that have reached each level
const PANCHAYAT_VISIBLE = [
  "Forwarded to Panchayat Office", "Received by Panchayat Office", "Rejected by Panchayat Office",
  "Forwarded to Department", "Accepted by Department", "Rejected by Department", "Assigned to Field Staff",
  "Inspection Scheduled", "In Progress", "Awaiting Department Review", "Resolved"
];
const DEPARTMENT_VISIBLE = [
  "Forwarded to Department", "Accepted by Department", "Rejected by Department", "Assigned to Field Staff",
  "Inspection Scheduled", "In Progress", "Awaiting Department Review", "Resolved"
];

const need = (payload, field) => {
  const v = clean(payload[field]);
  if (!v) throw new AppError(`${field} is required`, 400, "VALIDATION");
  return v;
};

// action name -> rule
const ACTIONS = {
  // ---- Ward Member ----
  verify: { role: "ward", from: ["Pending Ward Review"], to: "Verified", log: "Verified by Ward Member" },
  rejectWard: {
    role: "ward", from: ["Pending Ward Review"], to: "Rejected by Ward Member", log: "Rejected by Ward Member",
    run: (c, p) => { c.rejectionReason = need(p, "reason"); return c.rejectionReason; }
  },
  forwardPanchayat: { role: "ward", from: ["Verified"], to: "Forwarded to Panchayat Office", log: "Forwarded to Panchayat Office" },

  // ---- Panchayat Office ----
  acceptPanchayat: { role: "panchayat", from: ["Forwarded to Panchayat Office"], to: "Received by Panchayat Office", log: "Accepted by Panchayat Office" },
  rejectPanchayat: {
    role: "panchayat", from: ["Forwarded to Panchayat Office"], to: "Rejected by Panchayat Office", log: "Rejected by Panchayat Office",
    run: (c, p) => { c.rejectionReason = need(p, "reason"); return c.rejectionReason; }
  },
  forwardDepartment: {
    role: "panchayat", from: ["Received by Panchayat Office"], to: "Forwarded to Department", log: "Forwarded to Department",
    run: (c, p) => {
      const department = need(p, "department");
      if (!DEPARTMENTS.includes(department)) throw new AppError("Unknown department", 400, "VALIDATION");
      c.departmentName = department;
      c.departmentRemarks = clean(p.remarks);
      return (department + " " + c.departmentRemarks).trim();
    }
  },

  // ---- Officer / Department ----
  acceptDepartment: { role: "officer", from: ["Forwarded to Department"], to: "Accepted by Department", log: "Accepted by Department Officer" },
  rejectDepartment: {
    role: "officer", from: ["Forwarded to Department"], to: "Rejected by Department", log: "Rejected by Department",
    run: (c, p) => { c.departmentRejectionReason = need(p, "reason"); return c.departmentRejectionReason; }
  },
  assignStaff: {
    role: "officer", from: ["Accepted by Department"], to: "Assigned to Field Staff", log: "Assigned to Field Staff",
    run: (c, p) => {
      const name = need(p, "name"), mobile = need(p, "mobile");
      if (!MOBILE_RE.test(mobile)) throw new AppError("Enter a valid 10-digit mobile number", 400, "VALIDATION");
      c.fieldStaffName = name; c.fieldStaffMobile = mobile;
      return name;
    }
  },
  scheduleInspection: {
    role: "officer", from: ["Assigned to Field Staff"], to: "Inspection Scheduled", log: "Inspection Scheduled",
    run: (c, p) => {
      const date = need(p, "date"), time = need(p, "time");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) throw new AppError("Date must be YYYY-MM-DD", 400, "VALIDATION");
      if (!/^\d{2}:\d{2}$/.test(time)) throw new AppError("Time must be HH:MM", 400, "VALIDATION");
      c.inspectionDate = date; c.inspectionTime = time;
      return date + " " + time;
    }
  },
  startWork: {
    role: "officer", from: ["Inspection Scheduled"], to: "In Progress", log: "Work Started",
    run: c => c.fieldStaffName || ""
  },
  resolve: {
    role: "officer", from: ["In Progress", "Awaiting Department Review"], to: "Resolved", log: "Resolved by Department Officer",
    run: (c, p, now) => { c.resolutionNotes = need(p, "notes"); c.resolvedAt = now; return c.resolutionNotes; }
  }
};

// Apply one action to a complaint object (mongoose document or plain object).
// Throws AppError when the user, the current status or the payload is not allowed.
function applyAction(complaint, actionName, payload, user, now = new Date()) {
  const rule = ACTIONS[actionName];
  if (!rule) throw new AppError("Unknown action", 400, "UNKNOWN_ACTION");
  if (user.role !== rule.role) throw new AppError("You are not allowed to do this action", 403, "FORBIDDEN");
  if (!rule.from.includes(complaint.status)) {
    throw new AppError(`This complaint is "${complaint.status}" and cannot take this action now`, 409, "BAD_STATUS");
  }

  const remarks = rule.run ? rule.run(complaint, payload || {}, now) : "";
  complaint.status = rule.to;
  if (!Array.isArray(complaint.history)) complaint.history = [];
  complaint.history.push({ action: rule.log, remarks: remarks || "", byName: user.name, byRole: user.role, date: now });
  return complaint;
}

// MongoDB filter: complaints a staff member may see

function scopeFilter(user) {
  switch (user.role) {
    case "superadmin":
      return {};

    case "ward":
      return {
        districtCode: user.districtCode,
        mandalCode: user.mandalCode,
        villageCode: user.villageCode,
        wardNumber: String(user.wardNumber).trim()
      };

    case "panchayat":
      return {
        districtCode: user.districtCode,
        mandalCode: user.mandalCode,
        status: { $in: PANCHAYAT_VISIBLE }
      };

    case "officer":
      return {
        districtCode: user.districtCode,
        mandalCode: user.mandalCode,
        departmentName: user.department,
        status: { $in: DEPARTMENT_VISIBLE }
      };

    default:
      return { _id: null };
  }
}


module.exports = { ACTIONS, applyAction, scopeFilter, DEPARTMENTS, CATEGORIES, CATEGORY_DEPARTMENT, STATUSES, PANCHAYAT_VISIBLE, DEPARTMENT_VISIBLE };
