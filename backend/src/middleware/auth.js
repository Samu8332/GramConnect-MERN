const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AppError = require("../utils/AppError");

// Reads "Authorization: Bearer <token>", loads the user, and blocks unapproved accounts
async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) throw new AppError("Please login", 401, "NO_TOKEN");

    let payload;
    try { payload = jwt.verify(token, process.env.JWT_SECRET); }
    catch (e) { throw new AppError("Session expired. Please login again", 401, "BAD_TOKEN"); }

    const user = await User.findById(payload.id);
    if (!user || user.status !== "approved") throw new AppError("Account is not active", 401, "INACTIVE");
    req.user = user;
    next();
  } catch (err) { next(err); }
}

const authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : next(new AppError("You do not have access to this", 403, "FORBIDDEN"));

module.exports = { protect, authorize };
