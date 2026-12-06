const pool = require("../config/db");

exports.getAdminDashboard = async (req, res) => {
  try {
    const [usersResult, storesResult, ratingsResult] = await Promise.all([
      pool.query("SELECT COUNT(*)::int AS count FROM users"),
      pool.query("SELECT COUNT(*)::int AS count FROM stores"),
      pool.query("SELECT COUNT(*)::int AS count FROM ratings"),
    ]);

    res.status(200).json({
      status: "success",
      totalUsers: usersResult.rows[0].count,
      totalStores: storesResult.rows[0].count,
      totalRatings: ratingsResult.rows[0].count,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
