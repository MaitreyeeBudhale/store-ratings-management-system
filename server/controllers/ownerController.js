const { getStoresByOwnerId } = require("../repositories/storeRepository");
const { getRatingsByStoreOwner } = require("../repositories/ratingsRepository");

exports.getOwnerDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const [stores, ratings] = await Promise.all([
      getStoresByOwnerId(ownerId),
      getRatingsByStoreOwner(ownerId),
    ]);

    const averageRating =
      ratings.length > 0
        ? Number(
            (
              ratings.reduce((sum, item) => sum + Number(item.rating), 0) /
              ratings.length
            ).toFixed(2),
          )
        : 0;

    res.status(200).json({
      status: "success",
      stores,
      averageRating,
      ratings,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
