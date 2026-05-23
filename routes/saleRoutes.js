const router = require("express").Router();
const c = require("../controllers/saleController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.post("/",           protect, c.createSale);
router.get("/",            protect, c.getSales);
router.get("/dashboard",   protect, c.getDashboardStats);
router.get("/:id",         protect, c.getSaleById);

module.exports = router;
