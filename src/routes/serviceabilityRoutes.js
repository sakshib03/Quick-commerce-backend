const express = require("express");
const serviceabilityController = require("../controllers/serviceabilityController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
  "/:pincode",
  authMiddleware,
  serviceabilityController.checkServiceability
);

module.exports = router;