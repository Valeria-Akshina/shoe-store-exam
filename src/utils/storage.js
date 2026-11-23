import mockData from '../data/mockData.json';

const KEYS = {
  INITIALIZED: 'exam_shoe_initialized_v1',
  COMPANY: 'exam_shoe_company',
  USERS: 'exam_shoe_users',
  PRODUCTS: 'exam_shoe_products',
  ORDERS: 'exam_shoe_orders',
  CURRENT_USER: 'exam_shoe_current_user',
};

export function initStorage() {
  const isInit = localStorage.getItem(KEYS.INITIALIZED);
  if (!isInit) {
    localStorage.setItem(KEYS.COMPANY, JSON.stringify(mockData.companyName));
    localStorage.setItem(KEYS.USERS, JSON.stringify(mockData.users));
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(mockData.products));
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(mockData.orders));
    localStorage.setItem(KEYS.INITIALIZED, 'true');
  }
}

export function resetStorage() {
  Object.values(KEYS).forEach((key) => localStorage.removeItem(key));
  initStorage();
}

export function getCompanyName() {
  initStorage();
  return JSON.parse(localStorage.getItem(KEYS.COMPANY)) || 'StepPro';
}

export function getUsers() {
  initStorage();
  return JSON.parse(localStorage.getItem(KEYS.USERS)) || [];
}

export function getProducts() {
  initStorage();
  return JSON.parse(localStorage.getItem(KEYS.PRODUCTS)) || [];
}

export function saveProducts(products) {
  localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
}

export function getOrders() {
  initStorage();
  return JSON.parse(localStorage.getItem(KEYS.ORDERS)) || [];
}

export function saveOrders(orders) {
  localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
}

export function getCurrentUser() {
  const raw = localStorage.getItem(KEYS.CURRENT_USER);
  return raw ? JSON.parse(raw) : null;
}

export function setCurrentUser(user) {
  if (user) {
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(KEYS.CURRENT_USER);
  }
}

/**
 * Расчёт цены со скидкой 25%, если не было заказов за прошлый месяц.
 */
export function getPricingInfo(product) {
  const hasDiscount = Number(product.ordersLastMonth) === 0;
  const originalPrice = Number(product.price);
  const finalPrice = hasDiscount
    ? Math.round(originalPrice * 0.75)
    : originalPrice;

  return {
    hasDiscount,
    originalPrice,
    finalPrice,
  };
}

/**
 * Оформление заказа со списанием остатков.
 * Возвращает { ok: true } или { ok: false, error: '...' }.
 */
export function createOrder({ productId, quantity }) {
  const user = getCurrentUser();
  if (!user) {
    return { ok: false, error: 'Необходимо войти в систему' };
  }

  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty <= 0) {
    return { ok: false, error: 'Количество должно быть целым числом больше 0' };
  }

  const products = getProducts();
  const idx = products.findIndex((p) => p.id === Number(productId));
  if (idx === -1) {
    return { ok: false, error: 'Товар не найден' };
  }

  const product = products[idx];
  if (qty > Number(product.stock)) {
    return {
      ok: false,
      error: `Недостаточно остатков на складе (доступно: ${product.stock} шт.)`,
    };
  }

  // Списываем остаток
  const updatedProduct = {
    ...product,
    stock: Number(product.stock) - qty,
  };
  products[idx] = updatedProduct;
  saveProducts(products);

  // Создаём заказ
  const { finalPrice } = getPricingInfo(product);
  const orders = getOrders();
  const nextId =
    orders.length > 0 ? Math.max(...orders.map((o) => Number(o.id))) + 1 : 1001;

  const newOrder = {
    id: nextId,
    userLogin: user.login,
    userName: user.fullName,
    productId: product.id,
    productTitle: `${product.brand} | ${product.name}`,
    quantity: qty,
    totalPrice: finalPrice * qty,
    status: 'Новый',
    date: new Date().toISOString().slice(0, 10),
  };

  orders.unshift(newOrder);
  saveOrders(orders);

  return { ok: true, order: newOrder };
}

/**
 * Отмена заказа с возвратом остатков на склад.
 */
export function cancelOrder(orderId) {
  const orders = getOrders();
  const orderIdx = orders.findIndex((o) => Number(o.id) === Number(orderId));
  if (orderIdx === -1) {
    return { ok: false, error: 'Заказ не найден' };
  }

  const order = orders[orderIdx];
  if (order.status === 'Отменён') {
    return { ok: false, error: 'Заказ уже отменён' };
  }

  // Возвращаем товар на склад
  const products = getProducts();
  const prodIdx = products.findIndex((p) => Number(p.id) === Number(order.productId));
  if (prodIdx !== -1) {
    products[prodIdx] = {
      ...products[prodIdx],
      stock: Number(products[prodIdx].stock) + Number(order.quantity),
    };
    saveProducts(products);
  }

  orders[orderIdx] = {
    ...order,
    status: 'Отменён',
  };
  saveOrders(orders);

  return { ok: true };
}