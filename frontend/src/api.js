const BASE = '/api';

async function req(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  // Dashboard
  dashboardStats:     () => req('GET', '/dashboard/stats'),
  dashboardClaims:    () => req('GET', '/dashboard/recent-claims'),
  dashboardExpiring:  () => req('GET', '/dashboard/expiring-policies'),
  dashboardBreakdown: () => req('GET', '/dashboard/policy-breakdown'),

  // Customers
  getCustomers:   (params='') => req('GET',    `/customers${params}`),
  getCustomer:    (id)        => req('GET',    `/customers/${id}`),
  createCustomer: (data)      => req('POST',   '/customers', data),
  updateCustomer: (id, data)  => req('PUT',    `/customers/${id}`, data),
  deleteCustomer: (id)        => req('DELETE', `/customers/${id}`),

  // Policies
  getPolicies:  (params='') => req('GET',  `/policies${params}`),
  getPolicy:    (id)        => req('GET',  `/policies/${id}`),
  createPolicy: (data)      => req('POST', '/policies', data),
  updatePolicy: (id, data)  => req('PUT',  `/policies/${id}`, data),

  // Claims
  getClaims:   (params='') => req('GET',  `/claims${params}`),
  getClaim:    (id)        => req('GET',  `/claims/${id}`),
  createClaim: (data)      => req('POST', '/claims', data),
  updateClaim: (id, data)  => req('PUT',  `/claims/${id}`, data),

  // Agents
  getAgents: ()   => req('GET', '/agents'),
  getAgent:  (id) => req('GET', `/agents/${id}`),

  // Policy Catalog
  getCatalog:      (params='') => req('GET', `/catalog${params}`),
  getCatalogTypes: ()          => req('GET', '/catalog/types'),
  getCatalogItem:  (id)        => req('GET', `/catalog/${id}`),

  // Coupons
  getCoupons:      ()     => req('GET',  '/coupons'),
  validateCoupon:  (data) => req('POST', '/coupons/validate', data),
  redeemCoupon:    (data) => req('POST', '/coupons/redeem',   data),
};
