const db = require("../config/database");
const responseHelper = require("../utils/responseHelper");

// Lấy danh sách danh mục (có phân cấp)
exports.list = async (req, res, next) => {
  try {
    const [rows] = await db.query("SELECT * FROM categories ORDER BY createdAt DESC");
    responseHelper.success(res, rows, "Categories fetched");
  } catch (err) {
    next(err);
  }
};

// Tạo danh mục mới (admin)
exports.create = async (req, res, next) => {
  try {
    const { name, parentId } = req.body;
    const [result] = await db.query(
      "INSERT INTO categories (name, parentId, createdAt) VALUES (?, ?, NOW())",
      [name, parentId || null]
    );
    const [rows] = await db.query("SELECT * FROM categories WHERE id = ?", [result.insertId]);
    responseHelper.success(res, rows[0], "Category created", 201);
  } catch (err) {
    next(err);
  }
};

// Cập nhật danh mục
exports.update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await db.query("SELECT * FROM categories WHERE id = ?", [id]);
    if (!rows[0]) return responseHelper.error(res, "Category not found", 404);

    const { name, parentId } = req.body;
    await db.query(
      "UPDATE categories SET name = ?, parentId = ?, updatedAt = NOW() WHERE id = ?",
      [name || rows[0].name, parentId || rows[0].parentId, id]
    );

    const [updated] = await db.query("SELECT * FROM categories WHERE id = ?", [id]);
    responseHelper.success(res, updated[0], "Category updated");
  } catch (err) {
    next(err);
  }
};

// Xóa danh mục
exports.remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await db.query("SELECT * FROM categories WHERE id = ?", [id]);
    if (!rows[0]) return responseHelper.error(res, "Category not found", 404);

    await db.query("DELETE FROM categories WHERE id = ?", [id]);
    responseHelper.success(res, null, "Category deleted");
  } catch (err) {
    next(err);
  }
};
