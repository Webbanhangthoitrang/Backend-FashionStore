'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ProductVariant extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // ProductVariant belongs to Product
      ProductVariant.belongsTo(models.Product, {
        foreignKey: 'productId',
        as: 'product'
      });

      // ProductVariant has many CartItems
      ProductVariant.hasMany(models.CartItem, {
        foreignKey: 'productVariantId',
        as: 'cartItems'
      });

      // ProductVariant has many OrderItems
      ProductVariant.hasMany(models.OrderItem, {
        foreignKey: 'productVariantId',
        as: 'orderItems'
      });
    }
  }
  ProductVariant.init({
    productId: DataTypes.INTEGER,
    sku: DataTypes.STRING,
    color: DataTypes.STRING,
    size: DataTypes.STRING,
    price: DataTypes.DECIMAL,
    stock: DataTypes.INTEGER,
    imageUrl: DataTypes.STRING
  }, {
    timestamps: false,
    sequelize,
    modelName: 'ProductVariant',
    tableName: 'product_variants',
  });
  return ProductVariant;
};