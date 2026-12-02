const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

const register = async (userData) => {
  userData.email = userData.email.trim().toLowerCase();

  const existingUser = await userModel.getUserByEmail(userData.email);

  if (existingUser) {
    throw new Error("Email already exists");
  }

  const role = await userModel.getRoleById(userData.role_id);

  if (!role) {
    throw new Error("Invalid role_id");
  }

  const allowedRegistrationRoles = ["CUSTOMER", "DELIVERY_PARTNER"];

  if (!allowedRegistrationRoles.includes(role.name)) {
    throw new Error("This role cannot be registered publicly");
  }

  if (userData.status) {
    userData.status = userData.status.toUpperCase();
  }

  const passwordHash = await bcrypt.hash(userData.password, 10);

  const user = await userModel.createUser({
    name: userData.name.trim(),
    email: userData.email,
    phone: userData.phone ? userData.phone.trim() : null,
    password_hash: passwordHash,
    role_id: userData.role_id,
    status: userData.status || "ACTIVE",
  });

  return user;
};

const registerPartner = async (userData) => {
  const email = userData.email.trim().toLowerCase();

  const existingUser = await userModel.getUserByEmail(email);
  if (existingUser) {
    throw new Error("Email already exists");
  }

  let role = await userModel.getRoleByName("STORE_OWNER");
  if (!role) {
    role = await userModel.getRoleById(3);
  }
  if (!role) {
    throw new Error("Invalid role_id");
  }

  const passwordHash = await bcrypt.hash(userData.password, 10);

  return await userModel.createUser({
    name: userData.name.trim(),
    email,
    phone: userData.phone ? String(userData.phone).trim() : null,
    password_hash: passwordHash,
    role_id: role.id,
    status: "PENDING",
  });
};

const login = async (userData) => {
  const email = userData.email.trim().toLowerCase();

  const user = await userModel.getUserForLogin(email);

  if (!user) {
    throw new Error("Invalid email or password");
  }

  if (user.status !== "ACTIVE") {
    throw new Error("User account is not active");
  }

  const isPasswordValid = await bcrypt.compare(
    userData.password,
    user.password_hash,
  );

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  const { password_hash, ...safeUser } = user;

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT SECRET is not configured");
  }

  const token = jwt.sign(
    {
      userId: user.id,
      roleId: user.role_id,
      storeId: user.store_id,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    },
  );

  return {
    user: safeUser,
    token,
  };
};

module.exports = {
  register,
  registerPartner,
  login,
};
