const crypto = require("crypto");
const pool = require("../config/db");

// Get all users (excluding password)
const getAllUsers = async () => {
  const result = await pool.query(
    `SELECT id, name, email, address, role, "createdAt", "updatedAt"
     FROM users
     ORDER BY "createdAt" DESC`,
  );

  return result.rows;
};

// Get user by ID (excluding password)
const getUserById = async (id) => {
  const result = await pool.query(
    `SELECT id, name, email, address, role, "createdAt", "updatedAt"
     FROM users
     WHERE id = $1`,
    [id],
  );

  return result.rows[0];
};

// Get user by ID including password hash (for password verification)
const getUserWithPasswordById = async (id) => {
  const result = await pool.query("SELECT * FROM users WHERE id = $1", [id]);

  return result.rows[0];
};

// Find user by email (includes password hash for login)
const getUserByEmail = async ({ email }) => {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);

  return result.rows[0];
};

// Create user
const createUser = async ({
  name,
  email,
  password,
  address,
  role = "NORMAL_USER",
}) => {
  const id = crypto.randomUUID();
  const result = await pool.query(
    `INSERT INTO users (id, name, email, password, address, role, "updatedAt")
     VALUES ($1, $2, $3, $4, $5, $6, NOW())
     RETURNING id, name, email, address, role, "createdAt", "updatedAt"`,
    [id, name, email, password, address, role],
  );

  return result.rows[0];
};

// Update user
const updateUser = async (id, name, email, address) => {
  const result = await pool.query(
    `UPDATE users
     SET name = $1, email = $2, address = $3, "updatedAt" = NOW()
     WHERE id = $4
     RETURNING id, name, email, address, role, "createdAt", "updatedAt"`,
    [name, email, address, id],
  );

  return result.rows[0];
};

// Update user password
const updateUserPassword = async (id, password) => {
  const result = await pool.query(
    `UPDATE users
     SET password = $1, "updatedAt" = NOW()
     WHERE id = $2
     RETURNING id, name, email, address, role`,
    [password, id],
  );

  return result.rows[0];
};

// Delete user
const deleteUser = async (id) => {
  const result = await pool.query(
    "DELETE FROM users WHERE id = $1 RETURNING id",
    [id],
  );

  return result.rows[0];
};

module.exports = {
  getAllUsers,
  getUserById,
  getUserWithPasswordById,
  getUserByEmail,
  createUser,
  updateUser,
  updateUserPassword,
  deleteUser,
};
