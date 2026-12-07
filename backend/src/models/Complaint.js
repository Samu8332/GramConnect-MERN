const mongoose = require("mongoose");
const { STATUSES, CATEGORIES } = require("../utils/workflow");

const historySchema = new mongoose.Schema({
  action: { type: String, required: true },
  remarks: { type: String, default: "" },
  byName: { type: String, default: "" },
  byRole: { type: String, default: "" },
  date: { type: Date, default: Date.now }
}, { _id: false });

const complaintSchema = new mongoose.Schema({
  complaintId: { type: String, required: true, unique: true, index: true },

  // citizen
  name: { type: String, required: true, trim: true, maxlength: 80 },
  mobile: { type: String, required: true, match: /^[6-9]\d{9}$/ },

  // location (names for display, codes for routing)
  districtCode: { type: String, required: true }, district: { type: String, required: true },
  mandalCode: { type: String, required: true }, mandal: { type: String, required: true },
  villageCode: { type: String, required: true }, village: { type: String, required: true },
  wardNumber: { type: String, required: true, trim: true },
  complaintLocation: { type: String, default: "", maxlength: 300 },

  category: { type: String, enum: CATEGORIES, required: true },
  description: { type: String, required: true, maxlength: 2000 },
  photo: { type: String, default: "" },

  status: { type: String, enum: STATUSES, default: "Pending Ward Review", index: true },

  rejectionReason: String,
  departmentName: String, departmentRemarks: String, departmentRejectionReason: String,
  fieldStaffName: String, fieldStaffMobile: String,
  inspectionDate: String, inspectionTime: String,
  resolutionNotes: String, resolvedAt: Date,

  history: [historySchema],
  demo: { type: Boolean, default: false }
}, { timestamps: true });

// fast role-wise lookups
complaintSchema.index({ villageCode: 1, wardNumber: 1, status: 1 });
complaintSchema.index({ departmentName: 1, districtCode: 1, status: 1 });

module.exports = mongoose.model("Complaint", complaintSchema);
