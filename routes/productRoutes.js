const router = require("express").Router();
const c = require("../controllers/productController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.get("/",                  protect, c.getProducts);
router.get("/low-stock",         protect, c.getLowStockProducts);
router.get("/categories",        protect, c.getCategories);
router.get("/barcode/:barcode",  protect, c.getProductByBarcode);
router.post("/",    protect, authorizeRoles("admin","manager"), c.createProduct);
router.put("/:id",  protect, authorizeRoles("admin","manager"), c.updateProduct);
router.delete("/:id", protect, authorizeRoles("admin"), c.deleteProduct);

module.exports = router;
