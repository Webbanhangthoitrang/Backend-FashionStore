const { Notification } = require("../models");
const responseHelper = require("../utils/responseHelper");

// Lấy thông báo cho user
exports.list = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const notifications = await Notification.findAll({
      where: { userId },
      order: [["createdAt", "DESC"]],
    });
    responseHelper.success(res, notifications, "Notifications fetched");
  } catch (err) {
    next(err);
  }
};
