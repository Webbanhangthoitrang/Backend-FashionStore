# Fashion Store Frontend Integration

## Tổng quan
Đã tích hợp hoàn chỉnh frontend với backend API cho ứng dụng Fashion Store. Frontend được build với HTML5, CSS3, và Vanilla JavaScript.

## Cấu trúc Frontend

### 📁 Thư mục Public
```
public/
├── css/
│   └── style.css          # CSS chính cho toàn bộ ứng dụng
├── js/
│   ├── api-config.js      # Cấu hình API và utility functions
│   ├── auth.js            # Xử lý authentication
│   ├── home.js            # Logic trang chủ
│   ├── products.js        # Logic trang sản phẩm
│   └── cart.js           # Logic giỏ hàng
├── images/               # Hình ảnh static (placeholder)
├── index.html           # Trang chủ
├── login.html           # Trang đăng nhập
├── register.html        # Trang đăng ký
├── products.html        # Trang danh sách sản phẩm
└── cart.html           # Trang giỏ hàng
```

## Tính năng đã implement

### 🔐 **Authentication**
- ✅ Đăng nhập với email/password
- ✅ Đăng ký tài khoản mới
- ✅ Lưu trữ JWT token
- ✅ Auto-logout khi token hết hạn
- ✅ Redirect sau khi đăng nhập

### 🏠 **Trang chủ**
- ✅ Hiển thị danh mục sản phẩm
- ✅ Sản phẩm nổi bật
- ✅ Sản phẩm mới nhất
- ✅ Tìm kiếm sản phẩm
- ✅ Navigation responsive

### 🛍️ **Quản lý sản phẩm**
- ✅ Danh sách sản phẩm với pagination
- ✅ Lọc theo danh mục
- ✅ Lọc theo giá
- ✅ Lọc theo size, màu sắc
- ✅ Sắp xếp sản phẩm
- ✅ Tìm kiếm nâng cao
- ✅ View grid/list

### 🛒 **Giỏ hàng**
- ✅ Thêm sản phẩm vào giỏ
- ✅ Cập nhật số lượng
- ✅ Xóa sản phẩm
- ✅ Tính tổng tiền
- ✅ Hiển thị chi tiết sản phẩm

### 🎨 **UI/UX Features**
- ✅ Responsive design
- ✅ Loading indicators
- ✅ Notification system
- ✅ Error handling
- ✅ Modern CSS styling
- ✅ Font Awesome icons

## API Configuration

### Base URL
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

### Endpoints đã sử dụng
- **Authentication**: `/api/auth/login`, `/api/auth/register`
- **Products**: `/api/products`, `/api/products/:id`
- **Categories**: `/api/categories`
- **Cart**: `/api/cart`, `/api/cart/add`, `/api/cart/update/:id`
- **Users**: `/api/users/profile`

## Cách sử dụng

### 1. Start Backend Server
```bash
cd backend
npm start
# Server chạy tại http://localhost:5000
```

### 2. Truy cập Frontend
- **Trang chủ**: http://localhost:5000/
- **Đăng nhập**: http://localhost:5000/login.html
- **Đăng ký**: http://localhost:5000/register.html
- **Sản phẩm**: http://localhost:5000/products.html
- **Giỏ hàng**: http://localhost:5000/cart.html

### 3. Tài khoản Demo
- **Admin**: admin@example.com / admin123
- **User**: Đăng ký tài khoản mới (id sẽ bắt đầu từ 2)

## JavaScript Classes và Functions

### APIClient Class
```javascript
APIClient.get(url)           // GET request
APIClient.post(url, data)    // POST request
APIClient.put(url, data)     // PUT request
APIClient.delete(url)        // DELETE request
```

### AuthHelper Class
```javascript
AuthHelper.isLoggedIn()      // Kiểm tra đăng nhập
AuthHelper.getUser()         // Lấy thông tin user
AuthHelper.setAuth()         // Lưu auth data
AuthHelper.logout()          // Đăng xuất
AuthHelper.requireAuth()     // Yêu cầu đăng nhập
```

### Utils Class
```javascript
Utils.formatPrice(price)     // Format giá VNĐ
Utils.formatDate(date)       // Format ngày tháng
Utils.showNotification()     // Hiện thông báo
Utils.showLoader()           // Hiện loading
Utils.hideLoader()           // Ẩn loading
```

## Responsive Breakpoints
- **Desktop**: > 768px
- **Mobile**: <= 768px
- **Grid**: Flexible với minmax(280px, 1fr)

## Browser Support
- ✅ Chrome (Latest)
- ✅ Firefox (Latest)
- ✅ Safari (Latest)
- ✅ Edge (Latest)

## Features tiếp theo có thể thêm
- 🔄 Checkout process
- 🔄 Order history
- 🔄 User profile management
- 🔄 Product reviews
- 🔄 Wishlist
- 🔄 Admin panel
- 🔄 Real-time notifications
- 🔄 PWA features

## Troubleshooting

### CORS Issues
Đảm bảo backend đã cấu hình CORS đúng trong `app.js`

### API Not Loading
1. Kiểm tra server backend đang chạy
2. Verify API endpoints trong `api-config.js`
3. Check browser console for errors

### Authentication Issues
1. Clear localStorage
2. Kiểm tra JWT token format
3. Verify API response structure

## Development Tips
1. Sử dụng browser DevTools để debug
2. Check Network tab để xem API calls
3. Console.log để track data flow
4. Sử dụng responsive mode để test mobile

---

**Lưu ý**: Frontend này được thiết kế để hoạt động với backend API đã có. Đảm bảo backend server đang chạy trước khi test frontend.