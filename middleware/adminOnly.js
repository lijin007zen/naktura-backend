const admins = require("../config/admins");

module.exports.adminOnly = (req, res, next) => {
  if (!admins.includes(req.user.uid)) {
    return res.status(403).json({ message: "Admin access only" });
  }
  next();
};
