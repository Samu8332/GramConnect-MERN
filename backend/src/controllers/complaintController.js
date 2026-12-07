const crypto = require("crypto");
const Complaint = require("../models/Complaint");
const AppError = require("../utils/AppError");
const { isMobile, clean } = require("../utils/validators");
const { applyAction, scopeFilter, CATEGORIES } = require("../utils/workflow");

// GC-12345678 (8 random digits). Retries on the rare clash.
async function newComplaintId() {
  for (let i = 0; i < 6; i++) {
    const id = "GC-" + String(crypto.randomInt(0, 100000000)).padStart(8, "0");
    if (!(await Complaint.exists({ complaintId: id }))) return id;
  }
  throw new AppError("Could not create complaint id, try again", 500, "ID_FAIL");
}

// POST /api/complaints   (public, citizen)  multipart/form-data with optional "photo"
exports.create = async (req, res, next) => {
  try {
    const b = req.body;
    const required = ["name", "mobile", "districtCode", "district", "mandalCode", "mandal", "villageCode", "village", "wardNumber", "category", "description"];
    for (const f of required) if (!clean(b[f])) throw new AppError(`${f} is required`, 400, "VALIDATION");
    if (!isMobile(b.mobile)) throw new AppError("Enter a valid 10-digit mobile number", 400, "VALIDATION");
    if (!CATEGORIES.includes(b.category)) throw new AppError("Invalid category", 400, "VALIDATION");

    const complaintId = await newComplaintId();
    const complaint = await Complaint.create({
      complaintId,
      name: clean(b.name, 80), mobile: b.mobile,
      districtCode: clean(b.districtCode, 30), district: clean(b.district, 80),
      mandalCode: clean(b.mandalCode, 30), mandal: clean(b.mandal, 80),
      villageCode: clean(b.villageCode, 30), village: clean(b.village, 80),
      wardNumber: clean(b.wardNumber, 10), complaintLocation: clean(b.complaintLocation, 300),
      category: b.category, description: clean(b.description, 2000),
      photo: req.file ? "/uploads/" + req.file.filename : "",
      history: [{ action: "Complaint Submitted", byName: clean(b.name, 80), byRole: "citizen", date: new Date() }]
    });

    res.status(201).json({ success: true, complaintId: complaint.complaintId });
  } catch (e) { next(e); }
};

const mask = (s, keep) => s ? s.slice(0, keep) + "*".repeat(Math.max(s.length - keep, 0)) : "";

// GET /api/complaints/track/:complaintId   (public)  personal details are masked
exports.track = async (req, res, next) => {
  try {
    const c = await Complaint.findOne({ complaintId: String(req.params.complaintId).trim().toUpperCase() }).lean();
    if (!c) throw new AppError("Complaint not found. Please check your ID.", 404, "NOT_FOUND");
    res.json({
      success: true,
      complaint: {
        complaintId: c.complaintId, name: mask(c.name, 1), mobile: "******" + c.mobile.slice(-4),
        district: c.district, mandal: c.mandal, village: c.village, wardNumber: c.wardNumber,
        complaintLocation: c.complaintLocation, category: c.category, description: c.description,
        photo: c.photo || "",
        status: c.status, submittedAt: c.createdAt, departmentName: c.departmentName, resolutionNotes: c.resolutionNotes,
        history: c.history.map(h => ({ action: h.action, remarks: h.remarks, date: h.date }))
      }
    });
  } catch (e) { next(e); }
};

// GET /api/complaints   (staff, only their own scope)   ?status=&search=
exports.list = async (req, res, next) => {
  try {
    const filter = scopeFilter(req.user);
    const { status, search } = req.query;
    const and = [filter];
    if (status && status !== "all") and.push({ status: String(status) });
    if (search) {
      const rx = new RegExp(String(search).trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      and.push({ $or: [{ complaintId: rx }, { village: rx }, { category: rx }, { name: rx }] });
    }
    const complaints = await Complaint.find({ $and: and }).sort({ createdAt: -1 }).limit(1000).lean();
    res.json({ success: true, count: complaints.length, complaints });
  } catch (e) { next(e); }
};

// POST /api/complaints/:id/action   { action, ...payload }   (:id is the complaintId)
exports.act = async (req, res, next) => {
  try {
    const complaint = await Complaint.findOne({ $and: [{ complaintId: String(req.params.id).toUpperCase() }, scopeFilter(req.user)] });
    if (!complaint) throw new AppError("Complaint not found in your area", 404, "NOT_FOUND");

    applyAction(complaint, String(req.body.action || ""), req.body, req.user);
    await complaint.save();
    res.json({ success: true, complaint });
  } catch (e) { next(e); }
};
