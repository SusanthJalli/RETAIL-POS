const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const Database = require('better-sqlite3');

let mainWindow = null;
let db = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const isDev = process.env.NODE_ENV === 'development' || process.env.VITE_DEV_SERVER_URL;

  mainWindow.loadURL(
    isDev
      ? 'http://localhost:5173'
      : `file://${path.join(__dirname, '../dist/index.html')}`
  );

  if (isDev) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  const dbPath = path.join(app.getPath('userData'), 'pos.db');
  db = new Database(dbPath);
  console.log('✅ Connected to pos.db at:', dbPath);

  // ==================== TABLES ====================
  // 🔥 SETTINGS TABLE
  db.prepare(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  )
  `).run();

  // 🔥 NEW COLUMNS FOR GRN (Bill Discount + Freight)
  try { db.prepare(`ALTER TABLE purchases ADD COLUMN billDiscountPercent REAL DEFAULT 0`).run(); } catch {}
  try { db.prepare(`ALTER TABLE purchases ADD COLUMN billDiscountAmount REAL DEFAULT 0`).run(); } catch {}
  try { db.prepare(`ALTER TABLE purchases ADD COLUMN freight REAL DEFAULT 0`).run(); } catch {}
  try { db.prepare(`ALTER TABLE purchases ADD COLUMN freightGstRate REAL DEFAULT 5`).run(); } catch {}
  try { db.prepare(`ALTER TABLE purchases ADD COLUMN freightGstAmount REAL DEFAULT 0`).run(); } catch {}
  try { db.prepare(`ALTER TABLE purchases ADD COLUMN finalGrandTotal REAL`).run(); } catch {}
  try { db.prepare(`ALTER TABLE purchases ADD COLUMN verifiedAt TEXT`).run(); } catch {}

  // 🔥 CATEGORY TREE (UNLIMITED)
  db.prepare(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    parent_id INTEGER
  )
  `).run();

  // SALES
  db.prepare(`
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      items TEXT NOT NULL,
      subtotal REAL NOT NULL,
      gstAmount REAL NOT NULL,
      grandTotal REAL NOT NULL,
      paymentMode TEXT NOT NULL,
      customerPhone TEXT,
      customerName TEXT,
      discount TEXT,
      staff TEXT,
      dueAmount REAL DEFAULT 0,
      status TEXT DEFAULT 'active'
    )
  `).run();

  // PRODUCTS
  db.prepare(`
    CREATE TABLE IF NOT EXISTS products (
      barcode TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT,
      vendor TEXT,
      costprice REAL DEFAULT 0,
      mrp REAL DEFAULT 0,
      hsn TEXT,
      gstRate REAL DEFAULT 5,
      stock REAL DEFAULT 0,
      unit TEXT DEFAULT 'pcs',
      image TEXT
    )
  `).run();

  // PURCHASE MASTER (INVOICE)
  db.prepare(`
    CREATE TABLE IF NOT EXISTS purchases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      supplier TEXT,
      invoiceNo TEXT,
      date TEXT,
      items TEXT,
      total REAL,
      gstAmount REAL,
      status TEXT DEFAULT 'pending'
    )
  `).run();

  // GRN
  db.prepare(`
    CREATE TABLE IF NOT EXISTS grn (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      purchase_id INTEGER,
      date TEXT,
      items TEXT,
      total REAL
    )
  `).run();

  // STOCK MOVEMENTS
  db.prepare(`
    CREATE TABLE IF NOT EXISTS stock_movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT,
      barcode TEXT,
      type TEXT,
      qty REAL,
      note TEXT,
      user TEXT
    )
  `).run();

  // AUDIT
  db.prepare(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      user TEXT,
      action TEXT NOT NULL,
      details TEXT
    )
  `).run();

  // USERS
  db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT,
      role_id INTEGER,
      name TEXT
    )
  `).run();

  // ROLES
  db.prepare(`
    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role_name TEXT
    )
  `).run();

  // PERMISSIONS
  db.prepare(`
    CREATE TABLE IF NOT EXISTS permissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE
    )
  `).run();

  // ROLE PERMISSIONS
  db.prepare(`
    CREATE TABLE IF NOT EXISTS role_permissions (
      role_id INTEGER,
      permission_key TEXT
    )
  `).run();

  // 🔥 NEW MASTER TABLES
  db.prepare(`
    CREATE TABLE IF NOT EXISTS vendors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      gstNumber TEXT,
      phone TEXT,
      address TEXT,
      state TEXT,
      country TEXT,
      accountDetails TEXT,
      code TEXT
    )
  `).run();

  db.prepare(`
    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    )
  `).run();

  db.prepare(`
    CREATE TABLE IF NOT EXISTS groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    )
  `).run();

  db.prepare(`
    CREATE TABLE IF NOT EXISTS colours (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    )
  `).run();

  db.prepare(`
    CREATE TABLE IF NOT EXISTS sizes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    )
  `).run();

  db.prepare(`
    CREATE TABLE IF NOT EXISTS designs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    )
  `).run();

  // ==================== DEFAULT DATA ====================
  db.prepare(`
  INSERT OR IGNORE INTO settings (key, value)
  VALUES ('barcode_prefix', 'SB')
  `).run();

  db.prepare(`
    INSERT OR IGNORE INTO roles (id, role_name) VALUES
    (1, 'Super Admin'),
    (2, 'Server Admin'),
    (3, 'POS User')
  `).run();

  db.prepare(`
    INSERT OR IGNORE INTO users (username, password, role_id, name)
    VALUES ('admin', '1234', 1, 'Super Admin')
  `).run();

  // 🔥 ADD MISSING COLUMNS FOR VENDORS
  try { db.prepare(`ALTER TABLE vendors ADD COLUMN country TEXT`).run(); } catch {}
  try { db.prepare(`ALTER TABLE vendors ADD COLUMN accountDetails TEXT`).run(); } catch {}
  try { db.prepare(`ALTER TABLE vendors ADD COLUMN code TEXT`).run(); } catch {}

  // ==================== IPC HANDLERS ====================

  // BARCODE GENERATION
  ipcMain.handle("generate-barcode", () => {
    const prefix = db.prepare(
      "SELECT value FROM settings WHERE key = 'barcode_prefix'"
    ).get()?.value || "SB";

    const last = db.prepare(`
      SELECT barcode FROM products 
      WHERE barcode LIKE ? 
      ORDER BY barcode DESC LIMIT 1
    `).get(`${prefix}-%`);

    let nextNumber = 1;

    if (last?.barcode) {
      const num = parseInt(last.barcode.split("-")[1]);
      nextNumber = num + 1;
    }

    const barcode = `${prefix}-${String(nextNumber).padStart(5, "0")}`;
    return barcode;
  });

  // SETTINGS - GET
  ipcMain.handle("getSettings", () => {
    const rows = db.prepare("SELECT key, value FROM settings").all();
    const settings = {};
    rows.forEach(row => {
      settings[row.key] = row.value;
    });
    return settings;
  });

  // SETTINGS - UPDATE
  ipcMain.handle("updateSettings", async (event, key, value) => {
    try {
      db.prepare(`
        INSERT OR REPLACE INTO settings (key, value)
        VALUES (?, ?)
      `).run(key, value);
      return { success: true };
    } catch (err) {
      console.error('updateSettings error:', err);
      throw err;
    }
  });

  // LOGIN
  ipcMain.handle("login", (_, username, password) => {
    const user = db.prepare(`
      SELECT users.*, roles.role_name 
      FROM users 
      JOIN roles ON users.role_id = roles.id 
      WHERE username = ? AND password = ?
    `).get(username, password);

    if (!user) return null;

    return {
      id: user.id,
      name: user.name,
      role: user.role_name
    };
  });

  // USER MANAGEMENT
  ipcMain.handle("getUsers", () => {
    return db.prepare(`
      SELECT users.id, users.username, users.name, roles.role_name as role 
      FROM users 
      JOIN roles ON users.role_id = roles.id
    `).all();
  });

  ipcMain.handle("createUser", (_, data) => {
    try {
      db.prepare(`
        INSERT INTO users (username, password, role_id, name)
        VALUES (?, ?, ?, ?)
      `).run(data.username, data.password, data.role_id, data.name);
      return { success: true };
    } catch (err) {
      console.error(err);
      throw err;
    }
  });

  ipcMain.handle("updateUser", (_, data) => {
    try {
      db.prepare(`
        UPDATE users SET 
          name = ?,
          password = ?,
          role_id = ?
        WHERE id = ?
      `).run(data.name, data.password, data.role_id, data.id);
      return { success: true };
    } catch (err) {
      console.error(err);
      throw err;
    }
  });

  ipcMain.handle("deleteUser", (_, userId) => {
    try {
      db.prepare("DELETE FROM users WHERE id = ?").run(userId);
      return { success: true };
    } catch (err) {
      console.error(err);
      throw err;
    }
  });


  // SAVE SALE
  ipcMain.handle('save-sale', (_, saleData) => {
    const result = db.prepare(`
      INSERT INTO sales (
        date, items, subtotal, gstAmount, grandTotal, paymentMode,
        customerPhone, customerName, discount, staff, dueAmount
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      saleData.date,
      JSON.stringify(saleData.items),
      saleData.subtotal,
      saleData.gstAmount,
      saleData.grandTotal,
      saleData.paymentMode,
      saleData.customerPhone || null,
      saleData.customerName || null,
      JSON.stringify(saleData.discount || {}),
      saleData.staff || null,
      saleData.dueAmount || 0
    );

    return { id: result.lastInsertRowid };
  });

  // CANCEL BILL
  ipcMain.handle("update-sale-status", (_, id, status) => {
    db.prepare("UPDATE sales SET status = ? WHERE id = ?").run(status, id);
    return true;
  });

  // PRODUCTS
  ipcMain.handle('save-products', (_, products) => {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO products 
      (barcode, name, category, vendor, costprice, mrp, hsn, gstRate, stock, unit, image)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const transaction = db.transaction((list) => {
      for (const p of list) {
        stmt.run(
          p.barcode, p.name, p.category || null, p.vendor || null,
          p.costprice, p.mrp || null, p.hsn || null, p.gstRate,
          p.stock, p.unit || null, p.image || null
        );
      }
    });

    transaction(products);
    return true;
  });

  ipcMain.handle('get-products', () => {
    return db.prepare("SELECT * FROM products").all();
  });

  ipcMain.handle('get-sales', () => {
    return db.prepare("SELECT * FROM sales ORDER BY date DESC").all();
  });

  // CUSTOMERS
  ipcMain.handle('get-customers', () => {
    return db.prepare(`
      SELECT customerPhone, customerName, COUNT(*) as billsCount, SUM(grandTotal) as totalSales
      FROM sales 
      WHERE customerPhone IS NOT NULL 
      GROUP BY customerPhone, customerName 
      ORDER BY totalSales DESC
    `).all();
  });

  ipcMain.handle('getSalesByPhone', (_, phone) => {
    return db.prepare(`
      SELECT * FROM sales 
      WHERE customerPhone = ? 
      ORDER BY date DESC
    `).all(phone);
  });

  // AUDIT
  ipcMain.handle('addAuditLog', (_, logData) => {
    db.prepare(`
      INSERT INTO audit_logs (date, user, action, details)
      VALUES (?, ?, ?, ?)
    `).run(
      new Date().toISOString(),
      logData.user || "System",
      logData.action,
      logData.details
    );
  });

  ipcMain.handle('getAuditLogs', () => {
    return db.prepare("SELECT * FROM audit_logs ORDER BY date DESC").all();
  });

  // STOCK MOVEMENT
  ipcMain.handle("add-stock-movement", (_, data) => {
    db.prepare(`
      INSERT INTO stock_movements (date, barcode, type, qty, note, user)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      new Date().toISOString(),
      data.barcode,
      data.type,
      data.qty,
      data.note || "",
      data.user || "Admin"
    );
  });

  // PURCHASE
  ipcMain.handle("save-purchase", (_, data) => {
    const result = db.prepare(`
      INSERT INTO purchases (supplier, invoiceNo, date, items, total, gstAmount, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.supplier,
      data.invoiceNo,
      data.date,
      JSON.stringify(data.items),
      data.total,
      data.gstAmount,
      "pending"
    );

    return { id: result.lastInsertRowid };
  });

  ipcMain.handle("get-purchases", () => {
    return db.prepare("SELECT * FROM purchases ORDER BY date DESC").all();
  });

  // CREATE GRN
  ipcMain.handle("create-grn", (_, data) => {
    db.prepare(`
      INSERT INTO grn (purchase_id, date, items, total)
      VALUES (?, ?, ?, ?)
    `).run(
      data.purchase_id,
      new Date().toISOString(),
      JSON.stringify(data.items),
      data.total
    );

    data.items.forEach((item) => {
      db.prepare(`
        UPDATE products SET stock = stock + ? WHERE barcode = ?
      `).run(item.qty, item.barcode);

      db.prepare(`
        INSERT INTO stock_movements (date, barcode, type, qty, note, user)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        new Date().toISOString(),
        item.barcode,
        "purchase",
        item.qty,
        "GRN Entry",
        "Admin"
      );
    });

    db.prepare(`
      UPDATE purchases SET status = 'completed' WHERE id = ?
    `).run(data.purchase_id);

    return true;
  });

  // CATEGORY APIs
  ipcMain.handle("add-category", (_, data) => {
    return db.prepare(`
      INSERT INTO categories (name, parent_id)
      VALUES (?, ?)
    `).run(data.name, data.parent_id || null);
  });

  ipcMain.handle("get-categories", () => {
    return db.prepare("SELECT * FROM categories").all();
  });

  // MASTER APIs
  ipcMain.handle("getVendors", () => {
    const rows = db.prepare("SELECT * FROM vendors").all();
    return rows.map(v => ({
      id: v.id,
      name: v.name,
      gstin: v.gstNumber,
      mobile: v.phone,
      address: v.address,
      state: v.state,
      country: v.country,
      accountDetails: v.accountDetails,
      code: v.code
    }));
  });

  ipcMain.handle("saveVendor", (_, data) => {
    db.prepare(`
      INSERT INTO vendors 
      (name, gstNumber, phone, address, state, country, accountDetails, code)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.name,
      data.gstin || null,
      data.mobile || null,
      data.address || null,
      data.state || null,
      data.country || null,
      data.accountDetails || null,
      data.code || null
    );
    return true;
  });

  ipcMain.handle("updateVendor", (_, data) => {
    db.prepare(`
      UPDATE vendors SET
        name = ?,
        gstNumber = ?,
        phone = ?,
        address = ?,
        state = ?,
        country = ?,
        accountDetails = ?,
        code = ?
      WHERE id = ?
    `).run(
      data.name,
      data.gstin || null,
      data.mobile || null,
      data.address || null,
      data.state || null,
      data.country || null,
      data.accountDetails || null,
      data.code || null,
      data.id
    );
    return true;
  });

  ipcMain.handle("getDepartments", () => db.prepare("SELECT * FROM departments").all());
  ipcMain.handle("saveDepartment", (_, name) => db.prepare("INSERT INTO departments (name) VALUES (?)").run(name));

  ipcMain.handle("getGroups", () => db.prepare("SELECT * FROM groups").all());
  ipcMain.handle("saveGroup", (_, name) => db.prepare("INSERT INTO groups (name) VALUES (?)").run(name));

  ipcMain.handle("getCategories", () => db.prepare("SELECT * FROM categories").all());
  ipcMain.handle("saveCategory", (_, name) => db.prepare("INSERT INTO categories (name) VALUES (?)").run(name));

  ipcMain.handle("getColours", () => db.prepare("SELECT * FROM colours").all());
  ipcMain.handle("saveColour", (_, name) => db.prepare("INSERT INTO colours (name) VALUES (?)").run(name));

  ipcMain.handle("getSizes", () => db.prepare("SELECT * FROM sizes").all());
  ipcMain.handle("saveSize", (_, name) => db.prepare("INSERT INTO sizes (name) VALUES (?)").run(name));

  ipcMain.handle("getDesigns", () => db.prepare("SELECT * FROM designs").all());
  ipcMain.handle("saveDesign", (_, name) => db.prepare("INSERT INTO designs (name) VALUES (?)").run(name));

  // PRINT
  ipcMain.on("print-bill", (event, html) => {
    const printWindow = new BrowserWindow({ show: false });
    printWindow.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(html));

    printWindow.webContents.on("did-finish-load", () => {
      setTimeout(() => {
        printWindow.webContents.print({}, () => {
          printWindow.close();
        });
      }, 800);
    });
  });

  // RESET DB
  ipcMain.handle('reset-db', () => {
    db.exec("DELETE FROM sales; DELETE FROM products; DELETE FROM stock_movements; DELETE FROM audit_logs;");
    return true;
  });

  // GRN Handlers
  ipcMain.handle('save-grn', async (event, data) => {
    try {
      const grnStmt = db.prepare(`
        INSERT INTO purchases (
          supplier, invoiceNo, date, items, total, gstAmount, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      const grnResult = grnStmt.run(
        data.vendorId,
        data.invoiceNo,
        data.date,
        JSON.stringify(data.items),
        data.subtotal + data.gstAmount,
        data.gstAmount,
        'pending_grn'
      );

      const grnId = grnResult.lastInsertRowid;

      return { success: true, grnId };
    } catch (err) {
      console.error('save-grn error:', err);
      throw err;
    }
  });

  ipcMain.handle('get-pending-grns', async () => {
    try {
      const grns = db.prepare(`
        SELECT * FROM purchases 
        WHERE status = 'pending_grn' 
        ORDER BY date DESC
      `).all();

      for (let grn of grns) {
        grn.items = JSON.parse(grn.items || '[]');
        if (grn.supplier) {
          const vendor = db.prepare('SELECT name FROM vendors WHERE id = ?').get(grn.supplier);
          grn.vendorName = vendor?.name || 'Unknown';
        }
      }

      return grns;
    } catch (err) {
      console.error('get-pending-grns error:', err);
      return [];
    }
  });

  ipcMain.handle('verify-grn', async (event, data) => {
    const { 
      grnId, 
      items, 
      billDiscountPercent = 0,
      billDiscountAmount = 0,
      freight = 0,
      freightGstRate = 5,
      freightGstAmount = 0,
      finalGrandTotal,
      verifiedAt = new Date().toISOString()
    } = data;

    try {
      const transaction = db.transaction(() => {
        db.prepare(`
          UPDATE purchases 
          SET 
            status = 'completed',
            billDiscountPercent = ?,
            billDiscountAmount = ?,
            freight = ?,
            freightGstRate = ?,
            freightGstAmount = ?,
            finalGrandTotal = ?,
            verifiedAt = ?
          WHERE id = ?
        `).run(
          billDiscountPercent,
          billDiscountAmount,
          freight,
          freightGstRate,
          freightGstAmount,
          finalGrandTotal,
          verifiedAt,
          grnId
        );

        const grn = db.prepare('SELECT items FROM purchases WHERE id = ?').get(grnId);
        let grnItems = JSON.parse(grn?.items || '[]');

        for (let updatedItem of items) {
          const index = grnItems.findIndex(i => i.name === updatedItem.name);
          if (index !== -1) {
            grnItems[index].receivedQty = updatedItem.receivedQty || 0;
            grnItems[index].inlineDiscount = updatedItem.inlineDiscount || 0;
          }
        }

        db.prepare('UPDATE purchases SET items = ? WHERE id = ?').run(
          JSON.stringify(grnItems),
          grnId
        );

        for (let item of items) {
          const received = item.receivedQty || 0;

          db.prepare(`
            UPDATE products 
            SET stock = stock + ? 
            WHERE name = ?
          `).run(received, item.name);

          db.prepare(`
            INSERT INTO stock_movements 
            (date, barcode, type, qty, note, user)
            VALUES (?, ?, ?, ?, ?, ?)
          `).run(
            new Date().toISOString(),
            item.barcode || item.name,
            'purchase',
            received,
            `GRN #${grnId} verification - received ${received}`,
            'Admin'
          );
        }
      });

      transaction();
      return { success: true };
    } catch (err) {
      console.error('verify-grn error:', err);
      throw err;
    }
  });

  ipcMain.handle("getRoles", () => {
  return db.prepare("SELECT * FROM roles").all();
});

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  if (db) db.close();
});