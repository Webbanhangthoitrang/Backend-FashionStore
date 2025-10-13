'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class OrderStatusHistory extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // OrderStatusHistory belongs to Order
      OrderStatusHistory.belongsTo(models.Order, {
        foreignKey: 'orderId',
        as: 'order'
      });

      // OrderStatusHistory belongs to User (who changed the status)
      OrderStatusHistory.belongsTo(models.User, {
        foreignKey: 'changedBy',
        as: 'changedByUser'
      });
    }
  }
  OrderStatusHistory.init({
    orderId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    fromStatus: {
      type: DataTypes.ENUM('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'),
      allowNull: true
    },
    toStatus: {
      type: DataTypes.ENUM('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'),
      allowNull: false
    },
    changedBy: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    changedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'OrderStatusHistory',
    tableName: 'order_status_history',
    timestamps: false // Sử dụng changedAt thay vì createdAt/updatedAt
  });
  return OrderStatusHistory;
};