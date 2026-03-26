import { motion } from "framer-motion";
import { CartItem } from "../../types";

interface CartProps {
  cart: CartItem[];
  subtotal: number;
  gstAmount: number;
  grandTotal: number;
  globalDiscountType: "percent" | "fixed" | null;
  globalDiscountValue: number;
  onUpdateQty: (barcode: string, delta: number) => void;
  onOpenDiscountModal: (target: "global" | string) => void;
  onClearGlobalDiscount: () => void;
  onCheckout: () => void;
}

export default function Cart({
  cart,
  subtotal,
  gstAmount,
  grandTotal,
  globalDiscountType,
  globalDiscountValue,
  onUpdateQty,
  onOpenDiscountModal,
  onClearGlobalDiscount,
  onCheckout,
}: CartProps) {
  return (
    <div className="w-[420px] bg-white/50 backdrop-blur-2xl border-l border-white/30 p-6 flex flex-col shadow-xl">
      <h2 className="text-xl font-semibold mb-4">
        Cart ({cart.length})
      </h2>

      <div className="flex-1 space-y-4 overflow-y-auto">
        {cart.map((item) => (
          <motion.div
            key={item.barcode}
            layout
            className="rounded-2xl bg-white/40 border border-white/30 p-4 shadow-sm"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-semibold text-gray-800">{item.name}</p>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-800 transition"
                    onClick={() => onUpdateQty(item.barcode, -1)}
                  >
                    -
                  </button>
                  <span className="font-bold min-w-[20px] text-center text-gray-900">
                    {item.qty}
                  </span>
                  <button
                    className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-800 transition"
                    onClick={() => onUpdateQty(item.barcode, 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="text-right">
                <p className="font-semibold text-gray-900">
                  ₹{(Number(item.mrp) * Number(item.qty)).toFixed(2)}
                </p>
                {item.discountType && (
                  <p className="text-sm text-green-600 mt-1">
                    Discount: {item.discountType === "percent" ? `${item.discountValue}%` : `₹${item.discountValue}`}
                  </p>
                )}
              </div>
            </div>

            <button
              className="mt-2 w-full py-2 px-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium rounded-lg transition-all shadow-md flex items-center justify-center gap-2 text-sm"
              onClick={() => onOpenDiscountModal(item.barcode)}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Item Discount
            </button>
          </motion.div>
        ))}

        {cart.length === 0 && (
          <div className="text-center py-10 text-slate-500 font-medium">
            Cart is empty
          </div>
        )}
      </div>

      {/* Global Discount & Totals */}
      <div className="border-t border-white/40 pt-4 mt-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-700">Subtotal (excl. GST)</span>
          <span className="font-medium">₹{Number(subtotal).toFixed(2)}</span>
        </div>

        {globalDiscountType && (
          <div className="flex justify-between text-sm text-green-600 mb-1">
            <span>Global Discount ({globalDiscountType === "percent" ? "%" : "₹"})</span>
            <span>
              {globalDiscountType === "percent" ? `-${globalDiscountValue}%` : `-₹${globalDiscountValue}`}
            </span>
          </div>
        )}

        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>GST</span>
          <span>₹{Number(gstAmount).toFixed(2)}</span>
        </div>

        <div className="flex justify-between font-bold text-lg mt-1">
          <span>Grand Total</span>
          <span>₹{Number(grandTotal).toFixed(2)}</span>
        </div>

        <div className="flex gap-3 mt-4">
          <button
            className="flex-1 py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-700 hover:from-indigo-700 hover:to-purple-800 text-white font-medium rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
            onClick={() => onOpenDiscountModal("global")}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Bill Discount
          </button>

          {globalDiscountType && (
            <button
              className="py-3 px-4 bg-red-100 hover:bg-red-200 text-red-700 font-medium rounded-xl transition-all flex items-center justify-center"
              onClick={onClearGlobalDiscount}
            >
              Clear
            </button>
          )}
        </div>

        <button
          className="mt-4 w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-full text-lg font-semibold transition-all duration-300 hover:scale-[1.02] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={onCheckout}
          disabled={cart.length === 0}
        >
          Checkout
        </button>
      </div>
    </div>
  );
}