# 📁 Kế Hoạch Tổ Chức Lại Cấu Trúc Backend

## 🎯 Mục Tiêu
Tổ chức lại cấu trúc thư mục backend theo best practices của Node.js/Express để:
- Dễ dàng bảo trì và mở rộng
- Tách biệt rõ ràng giữa các concerns
- Giảm thiểu file rác trong thư mục gốc
- Tuân thủ chuẩn MVC và Clean Architecture

## 📋 Cấu Trúc Hiện Tại (Các Vấn Đề)

### ❌ Thư mục gốc quá lộn xộn (26+ files)
- 5 file test scripts (test-*.js, debug-*.js, health-check.js)
- 5 file SQL (reset-data.sql, reset-database.sql, test-user-*.sql, verify-database.sql)
- 3 file batch scripts (.bat)
- 4 file markdown reports (BACKEND_AUDIT_REPORT.md, CLEANUP_GUIDE.md, etc.)
- 2 file fix scripts (fix-*.js)
- 1 file Word document (Chuyên đề CNPM_Báo cáo.docx)

### ❌ Duplication: `validation/` vs `validators/`
- Cả 2 thư mục đều chứa validation logic
- `validation/`: 5 files (addressValidation.js, cartValidation.js, orderValidation.js, productValidation.js, userValidation.js)
- `validators/`: 5 files (addressValidation.js, authValidator.js, cartValidation.js, orderValidation.js, productValidation.js)

### ❌ Thiếu tổ chức cho scripts
- Không có thư mục riêng cho scripts/tools
- Test files lẫn lộn với source code

## ✅ Cấu Trúc Mới Đề Xuất

```
backend/
├── src/                          # Source code chính
│   ├── config/                   # Cấu hình
│   ├── controllers/              # Controllers
│   ├── middleware/               # Middleware
│   ├── models/                   # Sequelize models
│   ├── routes/                   # API routes
│   ├── services/                 # Business logic
│   ├── utils/                    # Utility functions
│   └── validators/               # Validation schemas (GỘP validation + validators)
│
├── database/                     # Database related
│   ├── migrations/               # Sequelize migrations
│   ├── seeders/                  # Seeders
│   ├── patches/                  # Database patches
│   └── sql/                      # SQL scripts (schema.sql, seeds.sql, cleanup-duplicates.sql)
│
├── tests/                        # Test files
│   ├── unit/                     # Unit tests
│   ├── integration/              # Integration tests
│   └── scripts/                  # Test scripts (test-*.js)
│
├── scripts/                      # Utility scripts
│   ├── setup/                    # Setup scripts (.bat files)
│   ├── database/                 # Database scripts (reset-*.sql, apply-db-patches.bat)
│   ├── tools/                    # Fix/debug tools (fix-*.js, debug-*.js)
│   └── health-check.js
│
├── docs/                         # Documentation
│   ├── reports/                  # Audit reports
│   │   ├── BACKEND_AUDIT_REPORT.md
│   │   ├── FINAL_REPORT.md
│   │   └── CLEANUP_GUIDE.md
│   ├── guides/                   # Guides
│   │   ├── DATABASE_RESET.md
│   │   ├── DATABASE_UPDATES.md
│   │   └── FRONTEND_INTEGRATION.md
│   └── misc/                     # Misc docs
│       └── Chuyên đề CNPM_Báo cáo.docx
│
├── public/                       # Static files
├── uploads/                      # User uploads
├── tmp/                          # Temporary files
├── logs/                         # Log files
│
├── .env                          # Environment variables
├── .env.example
├── .sequelizerc                  # Sequelize config
├── app.js                        # Express app
├── server.js                     # Server entry point
├── package.json
├── README.md
└── swagger.yaml                  # API documentation
```

## 🔄 Migration Plan (Step-by-Step)

### Phase 1: Tạo Cấu Trúc Thư Mục Mới
```bash
mkdir src
mkdir docs\reports docs\guides docs\misc
mkdir scripts\setup scripts\database scripts\tools
mkdir database\sql
mkdir tests\scripts
```

### Phase 2: Di Chuyển Files

#### 2.1. Di chuyển source code vào `src/`
- Move: config/ → src/config/
- Move: controllers/ → src/controllers/
- Move: middleware/ → src/middleware/
- Move: models/ → src/models/
- Move: routes/ → src/routes/
- Move: services/ → src/services/
- Move: utils/ → src/utils/

#### 2.2. Gộp validation logic vào `src/validators/`
- Copy tất cả files từ `validators/` → src/validators/
- Xóa thư mục `validation/` (duplicate)

#### 2.3. Tổ chức database files
- Move: migrations/ → database/migrations/
- Move: seeders/ → database/seeders/
- Move: database/patches/ → database/patches/
- Move: database/schema.sql → database/sql/schema.sql
- Move: database/seeds.sql → database/sql/seeds.sql
- Move: database/cleanup-duplicates.sql → database/sql/cleanup-duplicates.sql

#### 2.4. Tổ chức scripts
- Move: setup-database.bat → scripts/setup/
- Move: reset-database.bat → scripts/setup/
- Move: apply-db-patches.bat → scripts/database/
- Move: reset-database.sql → scripts/database/
- Move: reset-data.sql → scripts/database/
- Move: test-user-id.sql → scripts/database/ (hoặc xóa nếu không cần)
- Move: test-user-timestamps.sql → scripts/database/ (hoặc xóa nếu không cần)
- Move: verify-database.sql → scripts/database/ (hoặc xóa nếu không cần)
- Move: fix-response-helper.js → scripts/tools/
- Move: fix-all-models-timestamps.js → scripts/tools/
- Move: debug-user-registration.js → scripts/tools/
- Move: health-check.js → scripts/

#### 2.5. Tổ chức test files
- Move: test-endpoints.js → tests/scripts/
- Move: test-register.js → tests/scripts/
- Move: test-register-token.js → tests/scripts/
- Move: tests/api.test.js → tests/integration/

#### 2.6. Tổ chức documentation
- Move: BACKEND_AUDIT_REPORT.md → docs/reports/
- Move: FINAL_REPORT.md → docs/reports/
- Move: CLEANUP_GUIDE.md → docs/reports/
- Move: DATABASE_RESET.md → docs/guides/
- Move: DATABASE_UPDATES.md → docs/guides/
- Move: FRONTEND_INTEGRATION.md → docs/guides/
- Move: "Chuyên đề CNPM_Báo cáo.docx" → docs/misc/

### Phase 3: Cập Nhật Import Paths

#### 3.1. Update `app.js`
```javascript
// OLD paths
require('./routes/auth')
require('./middleware/errorHandler')

// NEW paths
require('./src/routes/auth')
require('./src/middleware/errorHandler')
```

#### 3.2. Update `server.js`
```javascript
// OLD
const app = require('./app');
const logger = require('./utils/logger');

// NEW
const app = require('./app');
const logger = require('./src/utils/logger');
```

#### 3.3. Update `.sequelizerc`
```javascript
// OLD paths
models-path: path.resolve('models')
migrations-path: path.resolve('migrations')

// NEW paths
models-path: path.resolve('src', 'models')
migrations-path: path.resolve('database', 'migrations')
```

#### 3.4. Update `package.json` scripts
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "node tests/scripts/test-endpoints.js",
    "db:migrate": "sequelize db:migrate",
    "db:seed": "sequelize db:seed:all",
    "health": "node scripts/health-check.js"
  }
}
```

### Phase 4: Update Internal Imports

Cần update tất cả imports trong:
- Controllers: require('../services/...) → require('../../services/...)
- Routes: require('../controllers/...) → require('../controllers/...)
- Services: require('../models/...) → require('../models/...)
- Models: require('../config/database') → require('../config/database')

## ⚠️ Lưu Ý Quan Trọng

1. **Backup trước khi di chuyển**: Tạo git commit hoặc backup thư mục
2. **Test sau mỗi phase**: Chạy server và test endpoints
3. **Update .gitignore**: Đảm bảo node_modules/, logs/, uploads/, tmp/ vẫn được ignore
4. **Update documentation**: Cập nhật README.md với cấu trúc mới
5. **Team communication**: Thông báo team về thay đổi cấu trúc

## 🎯 Benefits Sau Khi Hoàn Thành

✅ Thư mục gốc sạch sẽ (chỉ 8-10 files quan trọng)
✅ Source code tách biệt rõ ràng trong `src/`
✅ Documentation có tổ chức trong `docs/`
✅ Scripts và tools dễ tìm trong `scripts/`
✅ Database files tập trung trong `database/`
✅ Dễ dàng onboard developers mới
✅ Tuân thủ best practices của Node.js/Express

## 📊 File Count Comparison

### Before:
- Root directory: 26+ files
- validation/ + validators/: 2 duplicate folders

### After:
- Root directory: 8 essential files
- All organized in proper folders
- No duplication

## 🚀 Execution

Bạn có muốn tôi thực hiện migration này không? 
Tôi có thể:
1. Tạo script tự động để di chuyển files
2. Cập nhật tất cả import paths
3. Tạo backup trước khi di chuyển
