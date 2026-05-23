const router = require("express").Router();
const c = require("../controllers/authController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.post("/login", c.loginUser);
router.get("/profile", protect, c.getProfile);
router.post("/register", protect, authorizeRoles("admin"), c.registerUser);
router.get("/users",    protect, authorizeRoles("admin"), c.getAllUsers);
router.put("/users/:id/toggle", protect, authorizeRoles("admin"), c.toggleUserStatus);

module.exports = router;
