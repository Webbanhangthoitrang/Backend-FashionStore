'use strict';
require('dotenv').config();
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // User belongs to Role
      User.belongsTo(models.Role, {
        foreignKey: 'roleId',
        as: 'role'
      });

      // User has many Addresses
      User.hasMany(models.Address, {
        foreignKey: 'userId',
        as: 'addresses'
      });

      // User has one Cart
      User.hasOne(models.Cart, {
        foreignKey: 'userId',
        as: 'cart'
      });

      // User has many Orders
      User.hasMany(models.Order, {
        foreignKey: 'userId',
        as: 'orders'
      });

      // User has many OrderStatusHistory (as the one who changed status)
      User.hasMany(models.OrderStatusHistory, {
        foreignKey: 'changedBy',
        as: 'statusChanges'
      });
    }
  }
  User.init({
    name: DataTypes.STRING,
    email: DataTypes.STRING,
    password: DataTypes.STRING,
    roleId: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    // Tắt timestamps vì database đã có DEFAULT CURRENT_TIMESTAMP
    timestamps: false,
    underscored: false,
  });
  return User;
};