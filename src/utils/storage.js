const CURRENT_USER_KEY = 'shoe_store_current_user';

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    return {
      id: parsed.id,
      login: parsed.login,
      fullName: parsed.fullName,
      role: parsed.role,
    };
  } catch {
    return null;
  }
}

export function setCurrentUser(user) {
  if (!user) {
    localStorage.removeItem(CURRENT_USER_KEY);
    return;
  }

  const normalized = {
    id: user.id,
    login: user.login,
    fullName: user.fullName,
    role: user.role,
  };

  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(normalized));
}

export function getPricingInfo(product) {
  const originalPrice = Number(product?.price ?? 0);
  const discountPercent = Number(product?.discountPercent ?? 0);
  const hasDiscount = discountPercent > 0;
  const finalPrice =
    product?.finalPrice !== undefined && product?.finalPrice !== null
      ? Number(product.finalPrice)
      : hasDiscount
        ? Math.round(originalPrice * (1 - discountPercent / 100))
        : originalPrice;

  return {
    hasDiscount,
    discountPercent,
    originalPrice,
    finalPrice,
  };
}
