module.exports = {
  USER_ROLES: {
    ADMIN: 1,
    CUSTOMER: 2,
    GUEST: 3
  },

  ORDER_STATUS: {
    PENDING: 'pending',
    PAID: 'paid',
    SHIPPED: 'shipped',
    DELIVERED: 'delivered',
    CANCELLED: 'cancelled'
  },

  PAYMENT_METHODS: {
    COD: 'COD'
  },

  PRODUCT_SIZES: ['XS','S','M','L','XL','XXL'],

  PRODUCT_COLORS: [
    'Đen','Trắng','Xám','Đỏ','Xanh dương','Xanh lá','Vàng','Hồng','Tím','Nâu','Cam','Be'
  ],

  CATEGORIES: {
    AO: 'Áo',
    QUAN: 'Quần',
    VAY: 'Váy',
    PHU_KIEN: 'Phụ kiện'
  },

  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 12,
    MAX_LIMIT: 100
  }
};
