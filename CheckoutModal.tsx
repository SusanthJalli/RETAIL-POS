import { motion } from "framer-motion";
import { useState } from "react";

interface CheckoutModalProps {
  grandTotal: number;
  staff: string;
  setStaff: (staff: string) => void;
  customerPhone: string;
  setCustomerPhone: (phone: string) => void;
  customerName: string;
  setCustomerName: (name: string) => void;
  customerBalance: number;
  paymentMode: string;
  setPaymentMode: (mode: string) => void;
  received: number;
  setReceived: (amount: number) => void;
  showSplit: boolean;
  setShowSplit: (show: boolean) => void;
  showStaff: boolean;
  setShowStaff: (show: boolean) => void;
  showHistory: boolean;
  setShowHistory: (show: boolean) => void;
  showCheckout: boolean;
  setShowCheckout: (show: boolean) => void;
  onComplete: () => void;
  lookupCustomer: (phone: string) => void;
}

export default function CheckoutModal({
  grandTotal,
  staff,
  setStaff,
  customerPhone,
  setCustomerPhone,
  customerName,
  setCustomerName,
  customerBalance,
  paymentMode,
  setPaymentMode,
  received,
  setReceived,
  showSplit,
  setShowSplit,
  showStaff,
  setShowStaff,
  showHistory,
  setShowHistory,
  setShowCheckout,
  onComplete,
  lookupCustomer,
}: CheckoutModalProps) {
  // Validation: check if both staff and paymentMode are selected
  const isFormValid = staff.trim() !== "" && paymentMode.trim() !== "";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.88, opacity: 0, y: 40 }}
        transition={{ type: "spring", stiffness: 220, damping: 22 }}
        className="bg-white/90 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-6 sm:p-8 w-full max-w-[700px] shadow-2xl border border-white/30 max-h-[95vh] overflow-y-auto"
      >
        <button
          className="text-sky-700 hover:text-sky-900 font-medium mb-4 sm:mb-6 block"
          onClick={() => setShowCheckout(false)}
        >
          ← Back
        </button>

        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-6">Checkout</h2>

        {/* Staff Selection */}
        <div className="mb-5">
          <button
            className={`pill w-full text-lg py-3.5 ${!staff ? 'border-red-400 text-red-600' : ''}`}
            onClick={() => setShowStaff(true)}
          >
            {staff || "Select Salesperson *"}
          </button>
          {!staff && (
            <p className="text-red-600 text-sm mt-1 text-center">
              Salesperson is required
            </p>
          )}
        </div>

        {/* Customer Phone & Name */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            className="input flex-1"
            placeholder="Customer Phone"
            value={customerPhone}
            onChange={(e) => {
              setCustomerPhone(e.target.value);
              lookupCustomer(e.target.value);
            }}
          />
          <button
            className="pill whitespace-nowrap sm:w-auto py-3.5 px-6"
            onClick={() => {
              if (customerPhone.trim()) {
                setShowHistory(true);
              } else {
                alert("Please enter a phone number first");
              }
            }}
          >
            View History
          </button>
        </div>

        <input
          className="input mb-3"
          placeholder="Customer Name (optional)"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
        />

        {customerBalance > 0 && (
          <p className="text-red-600 font-semibold text-center mb-5">
            Outstanding Balance: ₹{customerBalance.toFixed(2)}
          </p>
        )}

        {/* Grand Total */}
        <div className="text-4xl font-bold text-center my-6 border-t border-b border-gray-200 py-4">
          ₹{Number(grandTotal).toFixed(2)}
        </div>

        {/* Payment Mode */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <button 
            className={`pill py-3.5 text-base ${paymentMode === "cash" ? "bg-green-600 text-white" : ""}`}
            onClick={() => setPaymentMode("cash")}
          >
            Cash
          </button>
          <button 
            className={`pill py-3.5 text-base ${paymentMode === "upi" ? "bg-green-600 text-white" : ""}`}
            onClick={() => setPaymentMode("upi")}
          >
            UPI
          </button>
          <button 
            className={`pill py-3.5 text-base ${paymentMode === "card" ? "bg-green-600 text-white" : ""}`}
            onClick={() => setPaymentMode("card")}
          >
            Card
          </button>
          <button 
            className={`pill py-3.5 text-base ${paymentMode === "split" ? "bg-green-600 text-white" : ""}`}
            onClick={() => setShowSplit(true)}
          >
            Split
          </button>
          <button
            className={`pill col-span-2 sm:col-span-4 py-3.5 text-base ${paymentMode === "advance" ? "bg-green-600 text-white" : ""}`}
            onClick={() => setPaymentMode("advance")}
          >
            Advance / Partial Payment
          </button>
        </div>

        {!paymentMode && (
          <p className="text-red-600 text-sm text-center mb-4">
            Please select a payment mode
          </p>
        )}

        {/* Cash / Advance amount input */}
        {(paymentMode === "cash" || paymentMode === "advance") && (
          <div className="mb-6">
            <input
              className="input"
              type="number"
              placeholder={paymentMode === "cash" ? "Cash Received" : "Amount Paying Now"}
              value={received || ""}
              onChange={(e) => setReceived(Number(e.target.value) || 0)}
            />
            {paymentMode === "cash" && (
              <p className="text-center mt-3 text-lg font-medium text-green-700">
                Change: ₹{Math.max(0, received - grandTotal).toFixed(2)}
              </p>
            )}
            {paymentMode === "advance" && (
              <p className="text-center mt-3 text-lg font-medium text-orange-700">
                Remaining Due: ₹{Math.max(0, grandTotal - received).toFixed(2)}
              </p>
            )}
          </div>
        )}

        {/* Complete Payment Button – disabled until both fields filled */}
        <button
          className={`w-full py-4 rounded-full text-xl font-semibold transition-all hover:scale-[1.02] shadow-lg ${
            isFormValid
              ? "bg-green-600 hover:bg-green-700 text-white"
              : "bg-gray-400 text-gray-700 cursor-not-allowed"
          }`}
          onClick={onComplete}
          disabled={!isFormValid}
        >
          Complete Payment
        </button>

        {!isFormValid && (
          <p className="text-red-600 text-sm text-center mt-3">
            Select salesperson and payment mode to continue
          </p>
        )}
      </motion.div>
    </div>
  );
}