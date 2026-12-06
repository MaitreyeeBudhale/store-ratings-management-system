const crypto = require("crypto");
const pool = require("../config/db");

// Create store
const createStore = async ({ name, email, address, ownerId }) => {
  const id = crypto.randomUUID();
  const result = await pool.query(
    `INSERT INTO stores (id, name, email, address, "ownerId", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, NOW())
     RETURNING id, name, email, address, "ownerId", "createdAt", "updatedAt"`,
    [id, name, email, address, ownerId],
  );
  return result.rows[0];
};

// Get all stores with average rating, rating count, and optional current user's rating
const getAllStores = async (userId = null) => {
  const result = await pool.query(
    `SELECT s.id, s.name, s.email, s.address, s."ownerId", s."createdAt", s."updatedAt",
            COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0)::float AS "averageRating",
            COUNT(r.id)::int AS "ratingCount",
            ur.id AS "userRatingId",
            ur.rating AS "userRating"
     FROM stores s
     LEFT JOIN ratings r ON r."storeId" = s.id
     LEFT JOIN ratings ur ON ur."storeId" = s.id AND ur."userId" = $1
     GROUP BY s.id, ur.id, ur.rating
     ORDER BY s."createdAt" DESC`,
    [userId],
  );

  return result.rows;
};

// Get store by ID with average rating, rating count, and optional current user's rating
const getStoreById = async (id, userId = null) => {
  const result = await pool.query(
    `SELECT s.id, s.name, s.email, s.address, s."ownerId", s."createdAt", s."updatedAt",
            COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0)::float AS "averageRating",
            COUNT(r.id)::int AS "ratingCount",
            ur.id AS "userRatingId",
            ur.rating AS "userRating"
     FROM stores s
     LEFT JOIN ratings r ON r."storeId" = s.id
     LEFT JOIN ratings ur ON ur."storeId" = s.id AND ur."userId" = $2
     WHERE s.id = $1
     GROUP BY s.id, ur.id, ur.rating`,
    [id, userId],
  );

  return result.rows[0];
};

// Get stores owned by a specific owner
const getStoresByOwnerId = async (ownerId) => {
  const result = await pool.query(
    `SELECT s.id, s.name, s.email, s.address, s."ownerId", s."createdAt", s."updatedAt",
            COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0)::float AS "averageRating",
            COUNT(r.id)::int AS "ratingCount"
     FROM stores s
     LEFT JOIN ratings r ON r."storeId" = s.id
     WHERE s."ownerId" = $1
     GROUP BY s.id
     ORDER BY s."createdAt" DESC`,
    [ownerId],
  );

  return result.rows;
};

module.exports = {
  createStore,
  getAllStores,
  getStoreById,
  getStoresByOwnerId,
};
