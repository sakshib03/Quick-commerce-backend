const express = require("express");
const router = express.Router();
const auditLogController = require("../controllers/auditLogController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// All audit log endpoints require Authentication & Admin authorization (Role 2 = ADMIN)
router.use(authMiddleware);
router.use(authorizeRoles(2));

router.get("/", auditLogController.getAuditLogs);
router.get("/:id", auditLogController.getAuditLogById);
router.post("/", auditLogController.createAuditLog);

module.exports = router;
