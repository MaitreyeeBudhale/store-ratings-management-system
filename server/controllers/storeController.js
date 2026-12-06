const {
  createStore,
  getAllStores,
  getStoreById,
} = require("../repositories/storeRepository");
const { getUserById } = require("../repositories/userRepository");

exports.createStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    if (!name || !email || !address || !ownerId) {
      return res.status(400).json({
        status: "failure",
        message: "name, email, address, and ownerId are required",
      });
    }

    const owner = await getUserById(ownerId);
    if (!owner) {
      return res.status(404).json({
        status: "failure",
        message: "owner not found",
      });
    }

    const store = await createStore({ name, email, address, ownerId });
    res.status(201).json({
      status: "success",
      message: "store created successfully",
      store,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getStores = async (req, res) => {
  try {
    const stores = await getAllStores(req.user?.id ?? null);
    res.status(200).json({
      status: "success",
      message: "fetched stores successfully",
      stores,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getStoreById = async (req, res) => {
  try {
    const id = req.params.id;
    const store = await getStoreById(id, req.user?.id ?? null);

    if (!store) {
      return res.status(404).json({
        status: "failure",
        message: "store not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "fetched store successfully",
      store,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
