const crypto = require("crypto");
const pool = require("../config/db");

const submitRatings = async ({ userId, storeId, rating }) => {
  const id = crypto.randomUUID();
  const result = await pool.query(
    `INSERT INTO ratings (id, "userId", "storeId", rating, "updatedAt")
     VALUES ($1, $2, $3, $4, NOW())
     RETURNING id, "userId", "storeId", rating, "createdAt", "updatedAt"`,
    [id, userId, storeId, rating],
  );
  return result.rows[0];
};

const updateRatings = async ({ id, userId, rating }) => {
  const result = await pool.query(
    `UPDATE ratings
     SET rating = $3, "updatedAt" = NOW()
     WHERE "userId" = $1 AND (id = $2 OR "storeId" = $2)
     RETURNING id, "userId", "storeId", rating, "createdAt", "updatedAt"`,
    [userId, id, rating],
  );
  return result.rows[0];
};

const getRatingsByStoreOwner = async (ownerId) => {
  const result = await pool.query(
    `SELECT r.id, r.rating, r."storeId", s.name AS "storeName",
            u.id AS "userId", u.name AS "userName", u.email AS "userEmail",
            r."createdAt", r."updatedAt"
     FROM ratings r
     INNER JOIN stores s ON s.id = r."storeId"
     INNER JOIN users u ON u.id = r."userId"
     WHERE s."ownerId" = $1
     ORDER BY r."updatedAt" DESC`,
    [ownerId],
  );
  return result.rows;
};

module.exports = {
  submitRatings,
  updateRatings,
  getRatingsByStoreOwner,
};
