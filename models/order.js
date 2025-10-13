'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Order extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Order belongs to User
      Order.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user'
      });

      // Order belongs to Address
      Order.belongsTo(models.Address, {
        foreignKey: 'addressId',
        as: 'address'
      });

      // Order has many OrderItems
      Order.hasMany(models.OrderItem, {
        foreignKey: 'orderId',
        as: 'orderItems'
      });

      // Order has one Payment
      Order.hasOne(models.Payment, {
        foreignKey: 'orderId',
        as: 'payment'
      });

      // Order has many OrderStatusHistory
      Order.hasMany(models.OrderStatusHistory, {
        foreignKey: 'orderId',
        as: 'statusHistory'
      });
    }
  }
  Order.init({
    userId: DataTypes.INTEGER,
    addressId: DataTypes.INTEGER,
    total: DataTypes.DECIMAL,
    status: DataTypes.ENUM('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'),
    paymentMethod: DataTypes.STRING
  }, {
    timestamps: false,
    sequelize,
    modelName: 'Order',
    tableName: 'orders',
  });
  return Order;
};