// preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // ──────────────────────────────────────────────────────────────
  // Your existing APIs (unchanged)
  // ──────────────────────────────────────────────────────────────

  // Login
  login: (username, password) => ipcRenderer.invoke('login', username, password),

  // Users & Roles (ADD THIS)
// ✅ CORRECT VERSION
getUsers: () => ipcRenderer.invoke('getUsers'),
getRoles: () => ipcRenderer.invoke('getRoles'),

  addCategory: (data) =>
  ipcRenderer.invoke("add-category", data),

  getStockMovements: () =>
  ipcRenderer.invoke("get-stock-movements"),

  updateSaleStatus: (id, status) =>
  ipcRenderer.invoke("update-sale-status", id, status),

  // Sales
  saveSale: (data) => ipcRenderer.invoke('save-sale', data),
  getSales: () => ipcRenderer.invoke('get-sales'),
  getSalesByPhone: (phone) => ipcRenderer.invoke('getSalesByPhone', phone),

  // Products
  getProducts: () => ipcRenderer.invoke('get-products'),
  saveProducts: (products) => ipcRenderer.invoke('save-products', products),

  // Customers
  getCustomers: () => ipcRenderer.invoke('get-customers'),

  // Audit
  addAuditLog: (logData) => ipcRenderer.invoke('addAuditLog', logData),
  getAuditLogs: () => ipcRenderer.invoke('getAuditLogs'),

  // Stock Movement
  addStockMovement: (data) => ipcRenderer.invoke('add-stock-movement', data),

  // GRN / Purchase
  createGRN: (data) => ipcRenderer.invoke('create-grn', data),
  savePurchase: (data) => ipcRenderer.invoke('save-purchase', data),
  getPurchases: () => ipcRenderer.invoke('get-purchases'),

  // 🔥 PRINT (correct)
  printBill: (html) => ipcRenderer.invoke('print-bill', html),

  // Settings / Reset
  resetDB: () => ipcRenderer.invoke('reset-db'),

  // Barcode (ONLY ONCE)
  generateBarcode: () => ipcRenderer.invoke('generate-barcode'),

  // ──────────────────────────────────────────────────────────────
  // Masters
  // ──────────────────────────────────────────────────────────────

  getVendors: () => ipcRenderer.invoke('getVendors'),
  saveVendor: (data) => ipcRenderer.invoke('saveVendor', data),
  updateVendor: (data) => ipcRenderer.invoke('updateVendor', data),

  getDepartments: () => ipcRenderer.invoke('getDepartments'),
  saveDepartment: (name) => ipcRenderer.invoke('saveDepartment', name),

  getGroups: () => ipcRenderer.invoke('getGroups'),
  saveGroup: (name) => ipcRenderer.invoke('saveGroup', name),

  getCategories: () => ipcRenderer.invoke('getCategories'),
  saveCategory: (name) => ipcRenderer.invoke('saveCategory', name),

  getColours: () => ipcRenderer.invoke('getColours'),
  saveColour: (name) => ipcRenderer.invoke('saveColour', name),

  getSizes: () => ipcRenderer.invoke('getSizes'),
  saveSize: (name) => ipcRenderer.invoke('saveSize', name),

  getDesigns: () => ipcRenderer.invoke('getDesigns'),
  saveDesign: (name) => ipcRenderer.invoke('saveDesign', name),

  // Settings
  getSettings: () => ipcRenderer.invoke('getSettings'),
  updateSettings: (key, value) => ipcRenderer.invoke('updateSettings', key, value),

  // ──────────────────────────────────────────────────────────────
  // Pending GRN & Verification
  // ──────────────────────────────────────────────────────────────

  saveGRN: (data) => ipcRenderer.invoke('save-grn', data),
  getPendingGRNs: () => ipcRenderer.invoke('get-pending-grns'),
  verifyGRN: (data) => ipcRenderer.invoke('verify-grn', data),

  // Stock helpers
  addStock: (data) => ipcRenderer.invoke('add-stock', data),
  getStockProducts: () => ipcRenderer.invoke('get-stock-products'),
  getProductDetails: (nameOrId) => ipcRenderer.invoke('get-product-details', nameOrId),
});