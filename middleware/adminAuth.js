const { auth } = require('./auth');
const { USER_ROLES } = require('../config/constants');
const responseHelper = require('../utils/responseHelper');

const adminAuth = (req, res, next) => {
  auth(req, res, () => {
    if (req.user.roleId !== USER_ROLES.ADMIN) {
      return responseHelper.forbidden(res, 'Admin access required');
    }
    next();
  });
};

module.exports = adminAuth;
