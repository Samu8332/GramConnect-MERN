const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const c = require("../controllers/complaintController");
const upload = require("../middleware/upload");
const { protect, authorize } = require("../middleware/auth");

const mk = (windowMs, limit) => rateLimit({ windowMs, limit, standardHeaders: true, legacyHeaders: false, message: { success: false, code: "RATE", message: "Too many requests, try later" } });

// public (citizens)
router.post("/", mk(60 * 60 * 1000, 30), upload.single("photo"), c.create);
router.get("/track/:complaintId", mk(15 * 60 * 1000, 60), c.track);

// staff
router.get("/", protect, authorize("ward", "panchayat", "officer", "superadmin"), c.list);
router.post("/:id/action", protect, authorize("ward", "panchayat", "officer"), c.act);

module.exports = router;
