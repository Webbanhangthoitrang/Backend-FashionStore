const { Product, ProductVariant, Category } = require("../models");
const cloudinary = require("../config/cloudinary");
const fs = require("fs");
const { getPublicIdFromUrl } = require("../utils/cloudUtils");
const responseHelper = require("../utils/responseHelper");

/**
 * List products + variants
 */
exports.list = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 12;
    const offset = (page - 1) * limit;
    const { Op } = require("sequelize");

    const { q, categoryId, minPrice, maxPrice, color, size } = req.query;

    const where = {};
    if (q) where.name = { [Op.like]: `%${q}%` };
    if (categoryId) where.categoryId = Number(categoryId);

    const variantWhere = {};
    if (minPrice) variantWhere.price = { ...(variantWhere.price || {}), [Op.gte]: Number(minPrice) };
    if (maxPrice) variantWhere.price = { ...(variantWhere.price || {}), [Op.lte]: Number(maxPrice) };
    if (color) variantWhere.color = color;
    if (size) variantWhere.size = size;

    const { rows, count } = await Product.findAndCountAll({
      where,
      include: [
        { model: ProductVariant, as: "variants", where: Object.keys(variantWhere).length ? variantWhere : undefined, required: false },
        { model: Category, as: "category", attributes: ["id", "name"] }
      ],
      distinct: true,
      limit,
      offset,
      order: [["id", "DESC"]], // Fixed: Changed from createdAt to id (since timestamps disabled)
    });

    responseHelper.success(res, { items: rows, total: count, page, limit }, "Products fetched");
  } catch (err) {
    next(err);
  }
};

/**
 * Get single product + variants
 */
exports.get = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const product = await Product.findByPk(id, {
      include: [
        { model: ProductVariant, as: "variants" },
        { model: Category, as: "category", attributes: ["id", "name"] }
      ],
    });

    if (!product) return responseHelper.error(res, "Product not found", 404);
    responseHelper.success(res, product, "Product fetched");
  } catch (err) {
    next(err);
  }
};

/**
 * Create product + 1 variant mặc định
 */
exports.create = async (req, res, next) => {
  try {
    const { name, description, categoryId, sku, color, size, price, stock } = req.body;
    let imageUrl = null;

    if (req.file) {
      const filePath = req.file.path;
      const uploadResult = await cloudinary.uploader.upload(filePath, {
        folder: "fashion-products",
        use_filename: true,
        unique_filename: false,
        resource_type: "image",
      });
      imageUrl = uploadResult.secure_url;
      try {
        fs.unlinkSync(filePath);
      } catch (e) {}
    }

    const product = await Product.create({
      name,
      description,
      categoryId,
    });

    const variant = await ProductVariant.create({
      productId: product.id,
      sku,
      color,
      size,
      price,
      stock,
      imageUrl,
    });

    const createdProduct = await Product.findByPk(product.id, {
      include: [{ model: ProductVariant, as: "variants" }],
    });

    responseHelper.success(res, createdProduct, "Product created", 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Update product + optional variant update
 */
exports.update = async (req, res, next) => {
  try {
    const productId = Number(req.params.id);
    const { name, description, categoryId, variantId, sku, color, size, price, stock } = req.body;

    const product = await Product.findByPk(productId);
    if (!product) return responseHelper.error(res, "Product not found", 404);

    // 1. Update product
    await product.update({
      name,
      description,
      categoryId,
    });

    // 2. Update variant nếu có
    if (variantId) {
      const variant = await ProductVariant.findOne({ where: { id: variantId, productId } });
      if (variant) {
        let imageUrl = variant.imageUrl;

        if (req.file) {
          const filePath = req.file.path;
          const uploadResult = await cloudinary.uploader.upload(filePath, {
            folder: "fashion-products",
            use_filename: true,
            unique_filename: false,
            resource_type: "image",
          });
          imageUrl = uploadResult.secure_url;
          try {
            fs.unlinkSync(filePath);
          } catch (e) {}

          // Xóa ảnh cũ
          const publicId = getPublicIdFromUrl(variant.imageUrl);
          if (publicId) {
            try { await cloudinary.uploader.destroy(publicId); } catch (e) {}
          }
        }

        await variant.update({
          sku,
          color,
          size,
          price,
          stock,
          imageUrl,
        });
      }
    }

    // Return updated product + variants
    const updatedProduct = await Product.findByPk(productId, {
      include: [{ model: ProductVariant, as: "variants" }],
    });

    responseHelper.success(res, updatedProduct, "Product updated");
  } catch (err) {
    next(err);
  }
};

/**
 * Delete product + cascade variants + xóa ảnh
 */
exports.remove = async (req, res, next) => {
  try {
    const productId = Number(req.params.id);

    const product = await Product.findByPk(productId);
    if (!product) return responseHelper.error(res, "Product not found", 404);

    const variants = await ProductVariant.findAll({ where: { productId } });

    // Xóa product + cascade variants
    await product.destroy();

    // Xóa ảnh Cloudinary của variants
    for (const v of variants) {
      const publicId = getPublicIdFromUrl(v.imageUrl);
      if (publicId) {
        try { await cloudinary.uploader.destroy(publicId); } catch (e) {}
      }
    }

    responseHelper.success(res, null, "Product deleted");
  } catch (err) {
    next(err);
  }
};
