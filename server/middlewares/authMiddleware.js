const jwt = require("jsonwebtoken");
const roles = require("../config/roles");
const { getUserById } = require("../repositories/userRepository");

const protect = async (req, res, next) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    try {
      const token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await getUserById(decoded.id);

      if (!user) {
        return res.status(401).json({ message: "Not authorized, user not found" });
      }

      req.user = user;
      return next();
    } catch (err) {
      return res.status(401).json({ message: "Not authorized, invalid token" });
    }
  }

  return res.status(401).json({ message: "Not authorized, no token" });
};

const authorize = (requiredRoles) => {
  const allowed = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const userRole = req.user.role;
    const roleCode = roles[userRole];

    if (allowed.includes(roleCode) || allowed.includes(userRole)) {
      return next();
    }

    return res.status(403).json({
      message: "The user does not have permission to access this resource",
    });
  };
};

module.exports = { protect, authorize };
