const {
  submitRatings,
  updateRatings,
} = require("../repositories/ratingsRepository");
const { getStoreById } = require("../repositories/storeRepository");

exports.submitRating = async (req, res) => {
  try {
    const userId = req.user.id;
    const { storeId, rating } = req.body;

    if (!storeId || rating === undefined) {
      return res.status(400).json({
        status: "failure",
        message: "storeId and rating are required",
      });
    }

    const parsedRating = Number(rating);
    if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({
        status: "failure",
        message: "rating must be an integer between 1 and 5",
      });
    }

    const store = await getStoreById(storeId);
    if (!store) {
      return res.status(404).json({
        status: "failure",
        message: "store not found",
      });
    }

    const ratings = await submitRatings({
      userId,
      storeId,
      rating: parsedRating,
    });

    res.status(201).json({
      status: "success",
      message: "submitted rating successfully",
      ratings,
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        status: "failure",
        message: "you have already rated this store",
      });
    }
    res.status(500).json({ error: error.message });
  }
};

exports.updateRating = async (req, res) => {
  try {
    const userId = req.user.id;
    const id = req.params.id;
    const { rating } = req.body;

    const parsedRating = Number(rating);
    if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({
        status: "failure",
        message: "rating must be an integer between 1 and 5",
      });
    }

    const ratings = await updateRatings({
      id,
      userId,
      rating: parsedRating,
    });

    if (!ratings) {
      return res.status(404).json({
        status: "failure",
        message: "rating not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "updated rating successfully",
      ratings,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
