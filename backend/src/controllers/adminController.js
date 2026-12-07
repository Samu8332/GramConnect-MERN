const User = require("../models/User");
const Complaint = require("../models/Complaint");
const AppError = require("../utils/AppError");

const WARD_LEVEL = ["Pending Ward Review", "Verified", "Rejected by Ward Member"];
const PAN_LEVEL = ["Forwarded to Panchayat Office", "Received by Panchayat Office", "Rejected by Panchayat Office"];
const DEPT_LEVEL = ["Forwarded to Department", "Accepted by Department", "Rejected by Department", "Assigned to Field Staff", "Inspection Scheduled", "In Progress", "Awaiting Department Review"];

// GET /api/admin/users?status=pending
exports.listUsers = async (req, res, next) => {
  try {
    const filter = { role: { $ne: "superadmin" } };
    if (req.query.status) filter.status = String(req.query.status);
    const users = await User.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, users: users.map(u => u.toSafe()) });
  } catch (e) { next(e); }
};

// PATCH /api/admin/users/:id/status   { status: approved | rejected | suspended }
exports.setUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["approved", "rejected", "suspended"].includes(status)) throw new AppError("Invalid status", 400, "VALIDATION");
    const user = await User.findById(req.params.id);
    if (!user || user.role === "superadmin") throw new AppError("User not found", 404, "NOT_FOUND");
    user.status = status;
    if (status === "approved") user.approvedAt = new Date();
    await user.save();
    res.json({ success: true, user: user.toSafe() });
  } catch (e) { next(e); }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role === "superadmin") throw new AppError("User not found", 404, "NOT_FOUND");
    await user.deleteOne();
    res.json({ success: true });
  } catch (e) { next(e); }
};

// GET /api/admin/overview   numbers for the Super Admin monitoring screens
exports.overview = async (req, res, next) => {
  try {
    const [byStatus, byCategory, byVillage, userCounts] = await Promise.all([
      Complaint.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
      Complaint.aggregate([{ $group: { _id: "$category", n: { $sum: 1 } } }]),
      Complaint.aggregate([{ $group: {
        _id: { villageCode: "$villageCode", village: "$village", mandal: "$mandal" },
        total: { $sum: 1 },
        done: { $sum: { $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0] } },
        rejected: { $sum: { $cond: [{ $regexMatch: { input: "$status", regex: "^Rejected" } }, 1, 0] } }
      } }, { $sort: { total: -1 } }, { $limit: 200 }]),
      User.aggregate([{ $match: { role: { $ne: "superadmin" } } }, { $group: { _id: "$status", n: { $sum: 1 } } }])
    ]);

    const st = Object.fromEntries(byStatus.map(x => [x._id, x.n]));
    const sum = list => list.reduce((a, s) => a + (st[s] || 0), 0);
    const total = byStatus.reduce((a, x) => a + x.n, 0);
    const resolved = st["Resolved"] || 0;
    const rejected = Object.entries(st).filter(([k]) => /^Rejected/.test(k)).reduce((a, [, n]) => a + n, 0);
    const users = Object.fromEntries(userCounts.map(x => [x._id, x.n]));

    res.json({
      success: true,
      totals: { total, resolved, rejected, open: total - resolved - rejected },
      levels: { ward: sum(WARD_LEVEL), panchayat: sum(PAN_LEVEL), department: sum(DEPT_LEVEL), resolved, rejected },
      byStatus: st,
      byCategory: Object.fromEntries(byCategory.map(x => [x._id, x.n])),
      villages: byVillage.map(v => ({ village: v._id.village, mandal: v._id.mandal, total: v.total, resolved: v.done, open: v.total - v.done - v.rejected })),
      users: { total: Object.values(users).reduce((a, n) => a + n, 0), pending: users.pending || 0, approved: users.approved || 0 }
    });
  } catch (e) { next(e); }
};

// GET /api/admin/complaints   (all complaints, same filters as the staff list)
exports.allComplaints = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const and = [{}];
    if (status && status !== "all") and.push({ status: String(status) });
    if (search) {
      const rx = new RegExp(String(search).trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      and.push({ $or: [{ complaintId: rx }, { village: rx }, { category: rx }, { name: rx }] });
    }
    res.json({ success: true, complaints: await Complaint.find({ $and: and }).sort({ createdAt: -1 }).limit(2000).lean() });
  } catch (e) { next(e); }
};

// GET /api/admin/export.csv
const csvCell = v => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;          // stops spreadsheet formula injection
  return '"' + s.replace(/"/g, '""') + '"';
};
exports.exportCsv = async (req, res, next) => {
  try {
    const cols = ["complaintId", "name", "mobile", "district", "mandal", "village", "wardNumber", "category", "description", "status", "departmentName", "fieldStaffName", "createdAt", "resolvedAt"];
    const rows = await Complaint.find().sort({ createdAt: -1 }).lean();
    const csv = "\ufeff" + [cols.join(",")].concat(rows.map(r => cols.map(c => csvCell(r[c] instanceof Date ? r[c].toISOString() : r[c])).join(","))).join("\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="gramconnect-complaints.csv"');
    res.send(csv);
  } catch (e) { next(e); }
};
