const userService = require("../services/userService");

const getUserById = async (req, res) => {
  try {
    const loggedInUserId = Number(req.user.userId);
    const loggedInUserRole = Number(req.user.roleId);
    const targetUserId = Number(req.params.id);

    // Allow Admin (Role 2) OR self-ownership
    if (loggedInUserRole !== 2 && loggedInUserId !== targetUserId) {
      return res.status(403).json({
        success: false,
        message: "Access denied: You can only view your own profile",
      });
    }

    const user = await userService.getUserById(targetUserId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsers();

    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const updateUserStatus = async (req, res) => {
  try {
    const targetUserId = Number(req.params.id);
    if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user id",
      });
    }

    const rawStatus = req.body?.status ? String(req.body.status).trim().toUpperCase() : "";
    const allowedStatuses = ["ACTIVE", "INACTIVE", "PENDING", "BLOCKED"];
    if (!allowedStatuses.includes(rawStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Allowed: ACTIVE, INACTIVE, PENDING, BLOCKED",
      });
    }

    const updated = await userService.updateUserStatus(targetUserId, rawStatus);
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "User status updated",
      data: updated,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  getUserById,
  getAllUsers,
  updateUserStatus,
};
