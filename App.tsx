import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as XLSX from "xlsx";

import Login from "./components/pos/Login";
import Inventory from "./pages/Inventory";
import ProductGrid from "./components/pos/ProductGrid";
import Cart from "./components/pos/Cart";
import CheckoutModal from "./components/pos/CheckoutModal";
import SplitPaymentModal from "./components/pos/SplitPaymentModal";
import StaffSelectorModal from "./components/pos/StaffSelectorModal";
import CustomerHistoryModal from "./components/pos/CustomerHistoryModal";
import BillPreviewModal from "./components/pos/BillPreviewModal";
import DiscountModal from "./components/pos/DiscountModal";
import Reports from "./components/pos/Reports";
import Customers from "./components/pos/Customers";
import AuditTrail from "./components/pos/AuditTrail";
import Settings from "./components/pos/Settings";
import Purchase from "./pages/Purchase";
import CategoryManager from "./pages/CategoryManager";
import UserManagement from "./components/pos/UserManagement";   // ← Added

import AddPurchaseItemModal from "./components/pos/AddPurchaseItemModal";
import GRNModal from "./components/pos/GRNModal";

import { Product, CartItem } from "./types/index";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [purchase, setPurchase] = useState<any>({ items: [] });

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");

  // Main navigation state
  const [page, setPage] = useState<"pos" | "inventory" | "reports" | "customers" | "audit" | "settings" | "purchase" | "category" | "user-management">("pos");

  const [cart, setCart] = useState<CartItem[]>([]);

  const [showCheckout, setShowCheckout] = useState(false);
  const [showSplit, setShowSplit] = useState(false);
  const [showStaff, setShowStaff] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showBill, setShowBill] = useState(false);
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [discountTarget, setDiscountTarget] = useState<"global" | string | null>(null);

  // New modals for Purchase & GRN
  const [showLineModal, setShowLineModal] = useState(false);
  const [showGrnModal, setShowGrnModal] = useState(null);

  const [selectedBillData, setSelectedBillData] = useState(null);
  const [historyPhone, setHistoryPhone] = useState("");
  const [staff, setStaff] = useState("");
  const [paymentMode, setPaymentMode] = useState("");

  const [customerPhone, setCustomerPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerBalance, setCustomerBalance] = useState(0);

  const [received, setReceived] = useState(0);
  const [splitCash, setSplitCash] = useState(0);
  const [splitUpi, setSplitUpi] = useState(0);
  const [splitCard, setSplitCard] = useState(0);

  const [globalDiscountType, setGlobalDiscountType] = useState<"percent" | "fixed" | null>(null);
  const [globalDiscountValue, setGlobalDiscountValue] = useState(0);

  // Load products
  useEffect(() => {
    const loadProducts = async () => {
      try {
        if (window.api?.getProducts) {
          const saved = await window.api.getProducts();
          if (saved?.length > 0) {
            setProducts(saved);
            return;
          }
        }

        const response = await fetch("/products.xlsx");
        if (!response.ok) return;

        const buffer = await response.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        const formatted = jsonData.map((row: any, index) => {
          const costprice = Number(row.costprice) || 0;
          const mrp = Number(row.mrp) || costprice;
          const gstRate = Number(row.gstRate) || 5;
          const basePrice = mrp > 0 ? mrp / (1 + gstRate / 100) : 0;

          return {
            barcode: String(row.barcode || `PROD-${index + 1}`),
            name: row.name || "Unnamed Product",
            category: row.category || "",
            vendor: row.vendor || "",
            costprice,
            hsn: String(row.hsn || ""),
            gstRate,
            stock: Number(row.stock) || 0,
            unit: row.unit || "pcs",
            image: row.image || null,
            mrp,
            basePrice,
          };
        });

        setProducts(formatted);
        if (window.api?.saveProducts) window.api.saveProducts(formatted);
      } catch (err) {
        console.error("Failed to load products:", err);
      }
    };
    loadProducts();
  }, []);

  // Expose openHistory
  useEffect(() => {
    window.openHistory = (phone: string) => {
      setHistoryPhone(phone);
      setShowHistory(true);
    };

    return () => {
      window.openHistory = undefined;
    };
  }, []);

  const addToCart = (p: Product) => {
    if (p.stock === 0) {
      alert("This product is out of stock.");
      return;
    }
    const mrp = Number(p.mrp) || Number(p.costprice) || 0;
    const gstRate = Number(p.gstRate) || 5;
    const basePrice = mrp > 0 ? mrp / (1 + gstRate / 100) : 0;

    setCart((prev) => {
      const found = prev.find((i) => i.barcode === p.barcode);
      if (found) {
        return prev.map((i) =>
          i.barcode === p.barcode ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [
        ...prev,
        {
          barcode: p.barcode,
          name: p.name ?? "Unnamed Product",
          mrp,
          basePrice,
          gstRate,
          qty: 1,
          discountType: null,
          discountValue: 0,
        },
      ];
    });
  };

  const updateCartQty = (barcode: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.barcode === barcode ? { ...i, qty: Math.max(0, i.qty + delta) } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const openDiscountModal = (target: "global" | string) => {
    setDiscountTarget(target);
    setShowDiscountModal(true);
  };

  const applyDiscount = (type: "percent" | "fixed", value: number) => {
    if (discountTarget === "global") {
      setGlobalDiscountType(type);
      setGlobalDiscountValue(value);
    } else if (discountTarget) {
      setCart((prev) =>
        prev.map((item) =>
          item.barcode === discountTarget
            ? { ...item, discountType: type, discountValue: value }
            : item
        )
      );
    }
    setShowDiscountModal(false);
    setDiscountTarget(null);
  };

  const clearGlobalDiscount = () => {
    setGlobalDiscountType(null);
    setGlobalDiscountValue(0);
  };

  const lookupCustomer = async (phone: string) => {
    setCustomerPhone(phone);
    if (window.api?.getCustomers && phone.trim()) {
      try {
        const customers = await window.api.getCustomers();
        const existing = customers.find((c) => c.customerPhone === phone);
        if (existing) {
          setCustomerName(existing.customerName || "");
          setCustomerBalance(existing.balance || 0);
        } else {
          setCustomerName("");
          setCustomerBalance(0);
        }
      } catch (err) {
        console.error("Failed to lookup customer:", err);
        setCustomerName("");
        setCustomerBalance(0);
      }
    } else {
      setCustomerName("");
      setCustomerBalance(0);
    }
  };

  const openBill = async (bill) => {
    setSelectedBillData(bill);
    setShowBill(true);
  };

  const completeSale = async () => {
    const insufficient = cart.some((item) => {
      const prod = products.find((p) => p.barcode === item.barcode);
      return prod && prod.stock < item.qty;
    });

    if (insufficient) {
      alert("Cannot complete sale: insufficient stock for one or more items.");
      return;
    }

    setProducts((prevProducts) => {
      const updated = prevProducts.map((prod) => {
        const item = cart.find((i) => i.barcode === prod.barcode);
        if (item) {
          return { ...prod, stock: Math.max(0, prod.stock - item.qty) };
        }
        return prod;
      });

      if (window.api?.saveProducts) window.api.saveProducts(updated);
      return updated;
    });

    if (window.api?.saveSale) {
      const saleData = {
        date: new Date().toISOString(),
        items: cart,
        subtotal,
        gstAmount,
        grandTotal,
        paymentMode,
        customerPhone: customerPhone || null,
        customerName: customerName || null,
        discount: { type: globalDiscountType, value: globalDiscountValue },
        staff: staff || "Unknown",
      };

      await window.api.saveSale(saleData)
        .then(async (result) => {
          const savedSale = { ...saleData, id: result.id };
          setSelectedBillData(savedSale);
          setShowBill(true);

          for (let item of cart) {
            await window.api.addStockMovement({
              barcode: item.barcode,
              type: "sale",
              qty: -item.qty,
              note: "Sale",
              user: currentUser?.name || "Admin",
            });
          }
        })
        .catch((err) => {
          console.error("Failed to save sale:", err);
          alert("Sale completed but preview failed");
        });
    }

    setCustomerPhone("");
    setCustomerName("");
    setCustomerBalance(0);
    setCart([]);
    setShowCheckout(false);
    setShowSplit(false);
    setPaymentMode("");
    setReceived(0);
    setSplitCash(0);
    setSplitUpi(0);
    setSplitCard(0);
    clearGlobalDiscount();
  };

  // Cart calculations
  const cartCalculations = cart.reduce(
    (acc, item) => {
      const qty = Number(item.qty) || 0;
      const basePrice = Number(item.basePrice) || 0;
      const gstRate = Number(item.gstRate) || 5;
      let itemTotal = basePrice * qty;

      if (item.discountType === "percent" && item.discountValue) {
        itemTotal *= (1 - item.discountValue / 100);
      } else if (item.discountType === "fixed" && item.discountValue) {
        itemTotal = Math.max(0, itemTotal - item.discountValue);
      }

      const itemGst = itemTotal * (gstRate / 100);

      return {
        subtotal: acc.subtotal + itemTotal,
        gstAmount: acc.gstAmount + itemGst,
        grandTotal: acc.grandTotal + itemTotal + itemGst,
      };
    },
    { subtotal: 0, gstAmount: 0, grandTotal: 0 }
  );

  let { subtotal, gstAmount, grandTotal } = cartCalculations;

  if (globalDiscountType === "percent" && globalDiscountValue) {
    subtotal *= (1 - globalDiscountValue / 100);
  } else if (globalDiscountType === "fixed" && globalDiscountValue) {
    subtotal = Math.max(0, subtotal - globalDiscountValue);
  }

  gstAmount = subtotal * ((cart[0]?.gstRate || 5) / 100);
  grandTotal = subtotal + gstAmount;

  const cancelBill = async (billId) => {
    if (!window.confirm("Cancel this bill? Stock will be restored.")) return;

    try {
      const sales = await window.api.getSales();
      const bill = sales.find((s) => s.id === billId);
      if (!bill) return alert("Bill not found");

      const items = JSON.parse(bill.items || "[]");

      setProducts((prev) => {
        const updated = prev.map((prod) => {
          const item = items.find((i) => i.barcode === prod.barcode);
          if (item) return { ...prod, stock: prod.stock + item.qty };
          return prod;
        });

        window.api.saveProducts(updated);
        return updated;
      });

      for (let item of items) {
        await window.api.addStockMovement({
          barcode: item.barcode,
          type: "cancel",
          qty: item.qty,
          note: "Bill Cancel Restore",
          user: currentUser?.name || "Admin",
        });
      }

      await window.api.updateSaleStatus(billId, "cancelled");
      await window.api.addAuditLog({
        action: "Bill Cancelled",
        billId,
        user: currentUser?.name || "Admin",
        details: `Cancelled bill #${billId}`,
      });

      alert("Bill cancelled and stock restored");
      setShowBill(false);
    } catch (err) {
      console.error(err);
      alert("Failed to cancel bill");
    }
  };

  if (!isLoggedIn) {
    return <Login onLogin={(user) => { setIsLoggedIn(true); setCurrentUser(user); }} />;
  }

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50 to-slate-200">
      {/* Navbar */}
      <div className="bg-sky-600 text-white px-8 py-4 flex items-center shadow-lg">
        <img src="/sb-logo.png" alt="SB" className="h-9 w-9 mr-3" />
        <h1 className="text-2xl font-bold">SB POS</h1>
        <div className="ml-auto flex gap-6">
          <button onClick={() => setPage("pos")}>POS</button>
          <button onClick={() => setPage("inventory")}>Inventory</button>
          <button onClick={() => setPage("purchase")}>Purchase</button>
          <button onClick={() => setPage("customers")}>Customers</button>
          <button onClick={() => setPage("reports")}>Reports</button>
          <button onClick={() => setPage("audit")}>Audit Trail</button>
          <button onClick={() => setPage("settings")}>Settings</button>
          <button onClick={() => setIsLoggedIn(false)}>Logout</button>
        </div>
      </div>

      {/* Main Content */}
      {page === "pos" && (
        <div className="flex flex-1 overflow-hidden">
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-4">
              <input
                className="w-full px-6 py-4 rounded-full bg-white/50 backdrop-blur-2xl border border-white/40 shadow-sm focus:ring-2 focus:ring-blue-400 outline-none text-lg"
                placeholder="Search product / barcode"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <ProductGrid
              products={products}
              search={search}
              onAddToCart={addToCart}
            />
          </div>
          <Cart
            cart={cart}
            subtotal={subtotal}
            gstAmount={gstAmount}
            grandTotal={grandTotal}
            globalDiscountType={globalDiscountType}
            globalDiscountValue={globalDiscountValue}
            onUpdateQty={updateCartQty}
            onOpenDiscountModal={openDiscountModal}
            onClearGlobalDiscount={clearGlobalDiscount}
            onCheckout={() => setShowCheckout(true)}
          />
        </div>
      )}

      {page === "inventory" && <Inventory />}
      {page === "reports" && <Reports />}
      {page === "purchase" && <Purchase />}
      {page === "category" && <CategoryManager />}
      {page === "customers" && <Customers />}
      {page === "audit" && <AuditTrail />}

      {/* Settings with Manage Users support */}
      {page === "settings" && (
        <Settings 
          currentUser={currentUser} 
          onNavigate={setPage} 
        />
      )}

      {/* User Management Page */}
      {page === "user-management" && (
        <UserManagement currentUser={currentUser} />
      )}

      {/* Modals */}
      <AnimatePresence>
        {showCheckout && (
          <CheckoutModal
            grandTotal={grandTotal}
            staff={staff}
            setStaff={setStaff}
            customerPhone={customerPhone}
            setCustomerPhone={setCustomerPhone}
            customerName={customerName}
            setCustomerName={setCustomerName}
            customerBalance={customerBalance}
            paymentMode={paymentMode}
            setPaymentMode={setPaymentMode}
            received={received}
            setReceived={setReceived}
            showSplit={showSplit}
            setShowSplit={setShowSplit}
            showStaff={showStaff}
            setShowStaff={setShowStaff}
            showHistory={showHistory}
            setShowHistory={setShowHistory}
            showCheckout={showCheckout}
            setShowCheckout={setShowCheckout}
            onComplete={completeSale}
            lookupCustomer={lookupCustomer}
          />
        )}

        {showSplit && (
          <SplitPaymentModal
            grandTotal={grandTotal}
            splitCash={splitCash}
            setSplitCash={setSplitCash}
            splitUpi={splitUpi}
            setSplitUpi={setSplitUpi}
            splitCard={splitCard}
            setSplitCard={setSplitCard}
            setShowSplit={setShowSplit}
            onComplete={() => {
              setShowSplit(false);
              completeSale();
            }}
          />
        )}

        {showStaff && (
          <StaffSelectorModal
            setStaff={setStaff}
            setShowStaff={setShowStaff}
          />
        )}

        {showHistory && (
          <CustomerHistoryModal
            phone={historyPhone || customerPhone}
            balance={customerBalance}
            onClose={() => setShowHistory(false)}
            onViewBill={openBill}
          />
        )}

        {showBill && (
          <BillPreviewModal
            billData={selectedBillData}
            onClose={() => setShowBill(false)}
          />
        )}

        {showDiscountModal && (
          <DiscountModal
            title={discountTarget === "global" ? "Discount on Entire Bill" : "Discount on Item"}
            onApply={applyDiscount}
            onClose={() => {
              setShowDiscountModal(false);
              setDiscountTarget(null);
            }}
          />
        )}

        {showLineModal && (
          <AddPurchaseItemModal
            onSave={(newItem) => {
              const updatedItems = [...purchase.items, newItem];
              const subtotal = updatedItems.reduce((sum, i) => sum + (i.purchasePrice || 0) * (i.qty || 0), 0);
              const gstAmount = updatedItems.reduce((sum, i) => sum + ((i.purchasePrice || 0) * (i.qty || 0) * (i.gstRate || 5) / 100), 0);

              setPurchase({
                ...purchase,
                items: updatedItems,
                subtotal,
                gstAmount,
                grandTotal: subtotal + gstAmount
              });
            }}
            onClose={() => setShowLineModal(false)}
            products={products}
            openMaster={() => {}}
          />
        )}

        {showGrnModal && (
          <GRNModal
            purchase={showGrnModal}
            onClose={() => setShowGrnModal(null)}
            onComplete={() => {}}
          />
        )}
      </AnimatePresence>
    </div>
  );
}