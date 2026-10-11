const authService = require("../services/authService");

const register = async (req, res) => {
  try {
    if (!req.body.name || !req.body.name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    const nameRegex = /^[A-Za-z]+(?: [A-Za-z]+)*$/;

    if (!nameRegex.test(req.body.name.trim())) {
      return res.status(400).json({
        success: false,
        message: "Name can contain only letters and spaces",
      });
    }

    if (!req.body.password) {
      return res.status(400).json({
        success: false,
        message: "Password is required",
      });
    }

    if (req.body.password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    if (!req.body.confirm_password) {
      return res.status(400).json({
        success: false,
        message: "Confirm password is required",
      });
    }

    if (req.body.password !== req.body.confirm_password) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    if (req.body.phone) {
      const phoneRegex = /^[0-9]{10}$/;

      if (!phoneRegex.test(req.body.phone.trim())) {
        return res.status(400).json({
          success: false,
          message: "Phone number must contain exactly 10 digits",
        });
      }
    }

    if (
      !Number.isInteger(Number(req.body.role_id)) ||
      Number(req.body.role_id) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid role_id",
      });
    }

    if (!req.body.email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(req.body.email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format",
      });
    }

    const allowedStatuses = ["ACTIVE", "INACTIVE", "BLOCKED"];

    if (
      req.body.status &&
      !allowedStatuses.includes(req.body.status.toUpperCase())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    const result = await authService.register(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error) {
    console.error(error);

    if (error.message === "Invalid role_id") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error.message === "Email already exists") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error.message === "This role cannot be registered publicly") {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const login = async (req, res) => {
  try {
    if (!req.body.email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(req.body.email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format",
      });
    }

    if (!req.body.password) {
      return res.status(400).json({
        success: false,
        message: "Password is required",
      });
    }

    if (req.body.password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    const user = await authService.login(req.body);

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    if (error.message === "Invalid email or password") {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }

    if (error.message === "User account is not active") {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  register,
  login,
};
