'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Cart extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Cart belongs to User
      Cart.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user'
      });

      // Cart has many CartItems
      Cart.hasMany(models.CartItem, {
        foreignKey: 'cartId',
        as: 'cartItems'
      });
    }
  }
  Cart.init({
    userId: DataTypes.INTEGER
  }, {
    timestamps: false,
    sequelize,
    modelName: 'Cart',
    tableName: 'carts',
  });
  return Cart;
};