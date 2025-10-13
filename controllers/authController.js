const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User, Role } = require("../models");
const { USER_ROLES } = require("../config/constants");
require("dotenv").config();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret";
const JWT_EXPIRES = process.env.JWT_EXPIRES || "1d";

const RESET_TOKEN_EXP_MINUTES = Number(process.env.RESET_TOKEN_EXP_MINUTES || 10);
const passwordResetStore = new Map();

const createResetCode = () => String(Math.floor(100000 + Math.random() * 900000));

const normalizeEmail = (email) => email?.toString().trim().toLowerCase();

// ✅ Đăng ký user thường
exports.register = async (req, res) => {
  const { name, fullName, email, password } = req.body || {};
  const nameInput = (name || fullName || '').toString().trim();
  const emailInput = (email || '').toString().trim().toLowerCase();
  const passwordInput = (password || '').toString();

  if (!nameInput || !emailInput || !passwordInput) {
    return res.status(400).json({ success: false, message: "Thiếu thông tin" });
  }
  if (passwordInput.length < 6) {
    return res.status(400).json({ success: false, message: "Mật khẩu phải tối thiểu 6 ký tự" });
  }

  try {
    // Chống trùng email (so sánh theo lowercase)
    const existed = await User.findOne({ where: { email: emailInput } });
    if (existed) {
      return res.status(409).json({ success: false, message: "Email đã tồn tại" });
    }

    const hashed = await bcrypt.hash(passwordInput, 10);

    // Tìm role 'Customer' nếu có, nếu chưa seed thì để null (không ép default 2 tránh lỗi FK)
    const role = await Role.findOne({ where: { name: "Customer" } });
    const roleId = role ? role.id : null;

    const user = await User.create({
      name: nameInput,
      email: emailInput,
      password: hashed,
      roleId,
    });

    // Tạo token để frontend tự động login sau khi đăng ký
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.roleId },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    return res.status(201).json({
      success: true,
      message: "Đăng ký thành công",
      token,
      user: { id: user.id, name: user.name, email: user.email, roleId: user.roleId }
    });
  } catch (err) {
    // Lỗi thường gặp: unique email, FK role
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ success: false, message: "Email đã tồn tại" });
    }
    if (err.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({ success: false, message: "Role mặc định chưa được khởi tạo" });
    }
    return res.status(500).json({ success: false, message: "Lỗi server", error: err.message });
  }
};

// ✅ Đăng nhập chung cho cả admin + user
exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Thiếu thông tin" });
  }

  try {
    // 1. Nếu là admin (tài khoản trong .env)
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const token = jwt.sign(
        { email, role: USER_ROLES.ADMIN },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES }
      );
      return res.json({
        success: true,
        message: "Đăng nhập admin thành công",
        token,
        role: "admin",
      });
    }

    // 2. Nếu không phải admin thì check trong DB (user thường)
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ success: false, message: "Sai email" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ success: false, message: "Sai mật khẩu" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.roleId },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    res.json({
      success: true,
      message: "Đăng nhập thành công",
      token,
      role: user.roleId === USER_ROLES.ADMIN ? "admin" : "user",
      user: { id: user.id, name: user.name, email: user.email, role: user.roleId },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Lỗi server", error: err.message });
  }
};

// ✅ Lấy thông tin user từ token
exports.getMe = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Không có token" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    // Nếu là admin thì trả thông tin từ .env
    if (decoded.role === USER_ROLES.ADMIN) {
      return res.json({
        success: true,
        user: { id: 0, name: "Admin", email: ADMIN_EMAIL, role: "admin" },
      });
    }

    // Nếu là user thì lấy từ DB
    const user = await User.findByPk(decoded.id, {
      attributes: ["id", "name", "email", "roleId"],
    });
    if (!user) {
      return res.status(404).json({ success: false, message: "User không tồn tại" });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.roleId === USER_ROLES.ADMIN ? "admin" : "user",
      },
    });
  } catch (err) {
    return res.status(401).json({ success: false, message: "Token không hợp lệ", error: err.message });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    if (!email) {
      return res.status(400).json({ success: false, message: "Vui lòng nhập email" });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      // Không tiết lộ sự tồn tại của email
      return res.json({ success: true, message: "Nếu email tồn tại, mã xác nhận sẽ được gửi." });
    }

    const code = createResetCode();
    const expiresAt = Date.now() + RESET_TOKEN_EXP_MINUTES * 60 * 1000;

    passwordResetStore.set(email, { code, userId: user.id, expiresAt });

    // TODO: tích hợp gửi email thực tế. Tạm thời trả về kèm code ở môi trường dev để test nhanh
    const payload = {
      success: true,
      message: `Mã xác nhận đã được tạo. Mã hết hạn sau ${RESET_TOKEN_EXP_MINUTES} phút.`,
    };

    if (process.env.NODE_ENV !== 'production') {
      payload.code = code;
    }

    return res.json(payload);
  } catch (error) {
    return res.status(500).json({ success: false, message: "Không thể tạo mã đặt lại mật khẩu", error: error.message });
  }
};

exports.verifyResetCode = async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const code = req.body?.code?.toString().trim();

    if (!email || !code) {
      return res.status(400).json({ success: false, message: "Thiếu email hoặc mã xác nhận" });
    }

    const entry = passwordResetStore.get(email);
    if (!entry || entry.code !== code) {
      return res.status(400).json({ success: false, message: "Mã xác nhận không hợp lệ" });
    }

    if (entry.expiresAt < Date.now()) {
      passwordResetStore.delete(email);
      return res.status(400).json({ success: false, message: "Mã xác nhận đã hết hạn" });
    }

    return res.json({ success: true, message: "Mã xác nhận hợp lệ" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Không thể kiểm tra mã xác nhận", error: error.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const code = req.body?.code?.toString().trim();
    const newPassword = req.body?.password?.toString();

    if (!email || !code || !newPassword) {
      return res.status(400).json({ success: false, message: "Thiếu thông tin đặt lại mật khẩu" });
    }

    const entry = passwordResetStore.get(email);
    if (!entry || entry.code !== code) {
      return res.status(400).json({ success: false, message: "Mã xác nhận không hợp lệ" });
    }

    if (entry.expiresAt < Date.now()) {
      passwordResetStore.delete(email);
      return res.status(400).json({ success: false, message: "Mã xác nhận đã hết hạn" });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      passwordResetStore.delete(email);
      return res.status(404).json({ success: false, message: "Không tìm thấy người dùng" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: "Mật khẩu mới phải có ít nhất 6 ký tự" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    passwordResetStore.delete(email);

    return res.json({ success: true, message: "Đặt lại mật khẩu thành công" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Không thể đặt lại mật khẩu", error: error.message });
  }
};
