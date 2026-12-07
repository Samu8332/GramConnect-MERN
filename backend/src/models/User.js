const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  role: { type: String, enum: ["superadmin", "ward", "panchayat", "officer"], required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  mobile: { type: String, required: true, unique: true, match: /^[6-9]\d{9}$/ },
  email: { type: String, lowercase: true, trim: true, unique: true, sparse: true },
  password: { type: String, required: true, select: false },
  status: { type: String, enum: ["pending", "approved", "rejected", "suspended"], default: "pending", index: true },

  // area (ward / panchayat / officer)
  districtCode: String, district: String,
  mandalCode: String, mandal: String,
  villageCode: String, village: String,
  wardNumber: String,
  department: String,
  designation: String,

  // login protection
  failedAttempts: { type: Number, default: 0, select: false },
  lockUntil: { type: Date, select: false },

  approvedAt: Date,
  demo: { type: Boolean, default: false }
}, { timestamps: true });

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// what the API may send to the browser
userSchema.methods.toSafe = function () {
  return {
    id: this._id, role: this.role, name: this.name, mobile: this.mobile, email: this.email || "", status: this.status,
    districtCode: this.districtCode, district: this.district, mandalCode: this.mandalCode, mandal: this.mandal,
    villageCode: this.villageCode, village: this.village, wardNumber: this.wardNumber,
    department: this.department, designation: this.designation, createdAt: this.createdAt, demo: this.demo
  };
};

module.exports = mongoose.model("User", userSchema);
