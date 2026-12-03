const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, { method = 'GET', body, userId } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (userId !== undefined && userId !== null && userId !== '') {
    headers['x-user-id'] = String(userId);
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Сервер недоступен. Проверьте, запущен ли бэкенд.');
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => '');
    data = text ? { message: text } : null;
  }

  if (!response.ok) {
    const errorMessage =
      data?.message ||
      data?.error ||
      `Ошибка запроса (статус ${response.status})`;
    const error = new Error(errorMessage);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  login(login) {
    return request('/auth/login', {
      method: 'POST',
      body: { login },
    });
  },

  getCategories() {
    return request('/categories');
  },

  getProducts({ search = '', categoryId = '', sort = '' } = {}) {
    const params = new URLSearchParams();
    if (search && search.trim()) params.set('search', search.trim());
    if (categoryId) params.set('categoryId', String(categoryId));
    if (sort) params.set('sort', sort);

    const qs = params.toString();
    return request(qs ? `/products?${qs}` : '/products');
  },

  getProductById(id) {
    return request(`/products/${id}`);
  },

  createOrder({ productId, quantity }, userId) {
    return request('/orders', {
      method: 'POST',
      body: { productId, quantity },
      userId,
    });
  },

  getOrders(userId) {
    return request('/orders', {
      userId,
    });
  },

  updateOrderStatus(id, status, userId) {
    return request(`/orders/${id}`, {
      method: 'PATCH',
      body: { status },
      userId,
    });
  },

  deleteOrder(id, userId) {
    return request(`/orders/${id}`, {
      method: 'DELETE',
      userId,
    });
  },
};
