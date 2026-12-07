const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const { isMobile, isStrongPassword, isEmail, clean } = require("../utils/validators");
const { DEPARTMENTS } = require("../utils/workflow");

const MAX_ATTEMPTS = 5;
const LOCK_MS = 5 * 60 * 1000;

const sign = user => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "8h" });

const safeEqual = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

// GET /api/auth/setup-status  -> does the first Super Admin still need to be created?
exports.setupStatus = async (req, res, next) => {
  try { res.json({ success: true, needsSetup: (await User.countDocuments({ role: "superadmin" })) === 0 }); }
  catch (e) { next(e); }
};

// POST /api/auth/setup  -> one-time Super Admin creation, protected by SETUP_KEY from .env
exports.setup = async (req, res, next) => {
  try {
    const { setupKey, name, mobile, email, password } = req.body || {};
    if (!process.env.SETUP_KEY || !setupKey || !safeEqual(setupKey, process.env.SETUP_KEY)) throw new AppError("Wrong setup key", 403, "BAD_SETUP_KEY");
    if (await User.exists({ role: "superadmin" })) throw new AppError("Setup is already completed", 403, "SETUP_DONE");

    const normalizedName = clean(name, 80);
    const normalizedMobile = clean(mobile);
    const normalizedEmail = clean(email).toLowerCase();

    if (!normalizedName) throw new AppError("Name is required", 400, "VALIDATION");
    if (!isMobile(normalizedMobile)) throw new AppError("Enter a valid 10-digit mobile number", 400, "VALIDATION");
    if (normalizedEmail && !isEmail(normalizedEmail)) throw new AppError("Enter a valid email", 400, "VALIDATION");
    if (!isStrongPassword(password)) throw new AppError("Password needs 8+ characters with letters and numbers", 400, "VALIDATION");

    await User.create({
      role: "superadmin",
      name: normalizedName,
      mobile: normalizedMobile,
      email: normalizedEmail || undefined,
      password,
      status: "approved",
      approvedAt: new Date()
    });
    res.status(201).json({ success: true, message: "Super Admin created" });
  } catch (e) { next(e); }
};

// POST /api/auth/register  -> Ward / Panchayat / Officer. Always starts as "pending".
exports.register = async (req, res, next) => {
  try {
    const b = req.body;
    if (!["ward", "panchayat", "officer"].includes(b.role)) throw new AppError("Choose Ward Member, Panchayat Office or Officer", 400, "VALIDATION");
    if (!clean(b.name, 80)) throw new AppError("Name is required", 400, "VALIDATION");
    if (!isMobile(b.mobile)) throw new AppError("Enter a valid 10-digit mobile number", 400, "VALIDATION");
    if (b.email && !isEmail(b.email)) throw new AppError("Enter a valid email", 400, "VALIDATION");
    if (!isStrongPassword(b.password)) throw new AppError("Password needs 8+ characters with letters and numbers", 400, "VALIDATION");
    if (!b.districtCode || !b.district) throw new AppError("Select your district", 400, "VALIDATION");

    const data = {
      role: b.role, name: clean(b.name, 80), mobile: b.mobile, email: b.email || undefined, password: b.password, status: "pending",
      districtCode: clean(b.districtCode, 30), district: clean(b.district, 80)
    };

    
if (b.role === "officer") {
  if (!b.mandalCode || !b.mandal) {
    throw new AppError("Select your mandal", 400, "VALIDATION");
  }

  if (!DEPARTMENTS.includes(b.department)) {
    throw new AppError("Select a department", 400, "VALIDATION");
  }

  data.mandalCode = clean(b.mandalCode, 30);
  data.mandal = clean(b.mandal, 80);
  data.department = b.department;
  data.designation = clean(b.designation, 80);
} else {
  if (!b.mandalCode || !b.villageCode) {
    throw new AppError("Select mandal and village", 400, "VALIDATION");
  }

  Object.assign(data, {
    mandalCode: clean(b.mandalCode, 30),
    mandal: clean(b.mandal, 80),
    villageCode: clean(b.villageCode, 30),
    village: clean(b.village, 80)
  });

  if (b.role === "ward") {
    if (!clean(b.wardNumber, 10)) {
      throw new AppError("Ward number is required", 400, "VALIDATION");
    }

    data.wardNumber = clean(b.wardNumber, 10);
  }
}


    await User.create(data);
    res.status(201).json({ success: true, message: "Registered. You can login after the Super Admin approves your account." });
  } catch (e) { next(e); }
};

// POST /api/auth/login  { identifier: mobile or email, password }
exports.login = async (req, res, next) => {
  try {
    const identifier = clean(req.body.identifier, 120).toLowerCase();
    const password = String(req.body.password || "");
    if (!identifier || !password) throw new AppError("Invalid mobile/email or password", 401, "BAD_LOGIN");

    const user = await User.findOne({ $or: [{ mobile: identifier }, { email: identifier }] }).select("+password +failedAttempts +lockUntil");

    if (user && user.lockUntil && user.lockUntil > Date.now()) throw new AppError("Too many failed attempts. Try again in a few minutes.", 429, "LOCKED");

    const ok = user ? await user.comparePassword(password) : false;
    if (!ok) {
      if (user) {
        user.failedAttempts += 1;
        if (user.failedAttempts >= MAX_ATTEMPTS) { user.lockUntil = new Date(Date.now() + LOCK_MS); user.failedAttempts = 0; }
        await user.save();
      }
      throw new AppError("Invalid mobile/email or password", 401, "BAD_LOGIN");
    }

    if (user.failedAttempts || user.lockUntil) { user.failedAttempts = 0; user.lockUntil = undefined; await user.save(); }

    if (user.status === "pending") throw new AppError("Your account is waiting for Super Admin approval.", 403, "PENDING");
    if (user.status === "rejected") throw new AppError("Your registration was rejected. Please contact the Super Admin.", 403, "REJECTED");
    if (user.status === "suspended") throw new AppError("Your account is suspended. Please contact the Super Admin.", 403, "SUSPENDED");

    res.json({ success: true, token: sign(user), user: user.toSafe() });
  } catch (e) { next(e); }
};

// GET /api/auth/me
exports.me = (req, res) => res.json({ success: true, user: req.user.toSafe() });
