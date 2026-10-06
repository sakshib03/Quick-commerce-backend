const express = require("express");
const addressController = require("../controllers/addressController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  addressController.createAddress
);

router.get(
  "/",
  authMiddleware,
  addressController.getAddresses
);

router.get(
  "/default",
  authMiddleware,
  addressController.getDefaultAddress
);

router.patch(
  "/:id/default",
  authMiddleware,
  addressController.setDefaultAddress
);

router.get(
  "/:id",
  authMiddleware,
  addressController.getAddressById
);

router.put(
  "/:id",
  authMiddleware,
  addressController.updateAddress
);

router.delete(
  "/:id",
  authMiddleware,
  addressController.deleteAddress
);

module.exports = router;
