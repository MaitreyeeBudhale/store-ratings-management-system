const bcrypt = require("bcryptjs");
const roles = require("../config/roles");
const generateToken = require("../utils/generateToken");
const {
  getAllUsers,
  getUserById,
  getUserByEmail,
  createUser,
  deleteUser,
} = require("../repositories/userRepository");

exports.createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    if (!name || !email || !password || !address) {
      return res.status(400).json({
        status: "failure",
        message: "name, email, password, and address are required",
      });
    }

    const assignedRole = role || "NORMAL_USER";
    if (!Object.prototype.hasOwnProperty.call(roles, assignedRole)) {
      return res.status(400).json({
        status: "failure",
        message: "invalid role",
      });
    }

    const userExist = await getUserByEmail(email);

    if (userExist) {
      return res.status(400).json({
        status: "failure",
        message: "user already exist",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await createUser({
      name,
      email,
      password: hashedPassword,
      address,
      role: assignedRole,
    });

    res.status(201).json({
      status: "success",
      message: "user created successfully",
      user,
      token: generateToken(user.id),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await getAllUsers();

    res.status(200).json({
      status: "success",
      message: "fetched users successfully",
      users,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await getUserById(req.params.id);

    if (!user) {
      return res.status(404).json({
        status: "failure",
        message: "user not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "fetched user successfully",
      user,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  const id = req.params.id;
  try {
    const user = await deleteUser(id);

    if (!user) {
      return res.status(404).json({
        status: "failure",
        message: "user not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "deleted user successfully",
      user,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
