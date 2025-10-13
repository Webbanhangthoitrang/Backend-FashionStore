const db = require("../config/database");
const responseHelper = require("../utils/responseHelper");

// Lấy danh sách địa chỉ của user
exports.list = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [rows] = await db.query("SELECT * FROM addresses WHERE userId = ?", [userId]);
    responseHelper.success(res, rows, "User addresses fetched");
  } catch (err) {
    next(err);
  }
};

// Thêm địa chỉ mới
exports.create = async (req, res, next) => {
  try {
    const { fullName, phone, addressLine, city, province, postalCode, country } = req.body;
    const userId = req.user.id;
    const [result] = await db.query(
      "INSERT INTO addresses (userId, fullName, phone, addressLine, city, province, postalCode, country, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())",
      [userId, fullName, phone, addressLine, city, province, postalCode, country || "Vietnam"]
    );
    const [rows] = await db.query("SELECT * FROM addresses WHERE id = ?", [result.insertId]);
    responseHelper.success(res, rows[0], "Address created", 201);
  } catch (err) {
    next(err);
  }
};

// Cập nhật địa chỉ
exports.update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;
    const [rows] = await db.query("SELECT * FROM addresses WHERE id = ? AND userId = ?", [id, userId]);
    if (!rows[0]) return responseHelper.error(res, "Address not found", 404);

    const { fullName, phone, addressLine, city, province, postalCode, country } = req.body;
    await db.query(
      "UPDATE addresses SET fullName = ?, phone = ?, addressLine = ?, city = ?, province = ?, postalCode = ?, country = ?, updatedAt = NOW() WHERE id = ?",
      [
        fullName || rows[0].fullName,
        phone || rows[0].phone,
        addressLine || rows[0].addressLine,
        city || rows[0].city,
        province || rows[0].province,
        postalCode || rows[0].postalCode,
        country || rows[0].country,
        id
      ]
    );

    const [updated] = await db.query("SELECT * FROM addresses WHERE id = ?", [id]);
    responseHelper.success(res, updated[0], "Address updated");
  } catch (err) {
    next(err);
  }
};

// Xóa địa chỉ
exports.remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;
    const [rows] = await db.query("SELECT * FROM addresses WHERE id = ? AND userId = ?", [id, userId]);
    if (!rows[0]) return responseHelper.error(res, "Address not found", 404);

    await db.query("DELETE FROM addresses WHERE id = ?", [id]);
    responseHelper.success(res, null, "Address deleted");
  } catch (err) {
    next(err);
  }
};
