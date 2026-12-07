const router = require("express").Router();
const c = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/auth");

router.use(protect, authorize("superadmin"));

router.get("/users", c.listUsers);
router.patch("/users/:id/status", c.setUserStatus);
router.delete("/users/:id", c.deleteUser);
router.get("/overview", c.overview);
router.get("/complaints", c.allComplaints);
router.get("/export.csv", c.exportCsv);

module.exports = router;
