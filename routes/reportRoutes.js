const router = require("express").Router();
const c = require("../controllers/reportController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.get("/sales",     protect, authorizeRoles("admin","manager"), c.getSalesReport);
router.get("/inventory", protect, authorizeRoles("admin","manager"), c.getInventoryReport);

module.exports = router;
