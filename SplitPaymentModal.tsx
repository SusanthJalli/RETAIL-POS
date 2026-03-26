import { motion } from "framer-motion";

interface SplitPaymentModalProps {
  grandTotal: number;
  splitCash: number;
  setSplitCash: (val: number) => void;
  splitUpi: number;
  setSplitUpi: (val: number) => void;
  splitCard: number;
  setSplitCard: (val: number) => void;
  setShowSplit: (show: boolean) => void;
  onComplete: () => void;
}

export default function SplitPaymentModal({
  grandTotal,
  splitCash,
  setSplitCash,
  splitUpi,
  setSplitUpi,
  splitCard,
  setSplitCard,
  setShowSplit,
  onComplete,
}: SplitPaymentModalProps) {
  const paid = splitCash + splitUpi + splitCard;
  const remaining = Math.max(0, grandTotal - paid);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.88, opacity: 0, y: 40 }}
        transition={{ type: "spring", stiffness: 220, damping: 22 }}
        className="bg-white/90 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-6 sm:p-8 w-full max-w-[680px] shadow-2xl border border-white/30 max-h-[95vh] overflow-y-auto"
      >
        <button
          className="text-sky-700 hover:text-sky-900 font-medium mb-5 block"
          onClick={() => setShowSplit(false)}
        >
          ← Back to Checkout
        </button>

        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-6">Split Payment</h2>

        <div className="text-4xl font-bold text-center mb-8 border-b border-gray-200 pb-4">
          Total: ₹{Number(grandTotal).toFixed(2)}
        </div>

        <div className="space-y-4 mb-8">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cash</label>
            <input
              className="input w-full"
              type="number"
              placeholder="0.00"
              value={splitCash || ""}
              onChange={(e) => setSplitCash(Number(e.target.value) || 0)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">UPI</label>
            <input
              className="input w-full"
              type="number"
              placeholder="0.00"
              value={splitUpi || ""}
              onChange={(e) => setSplitUpi(Number(e.target.value) || 0)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Card</label>
            <input
              className="input w-full"
              type="number"
              placeholder="0.00"
              value={splitCard || ""}
              onChange={(e) => setSplitCard(Number(e.target.value) || 0)}
            />
          </div>
        </div>

        <div className="text-center mb-6 text-lg">
          <span className={remaining > 0 ? "text-orange-700 font-semibold" : "text-green-700 font-semibold"}>
            {remaining > 0
              ? `Remaining to pay: ₹${remaining.toFixed(2)}`
              : "Fully paid ✓"}
          </span>
        </div>

        <button
          className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-full text-xl font-semibold transition-all hover:scale-[1.02] disabled:opacity-60 disabled:hover:scale-100 disabled:cursor-not-allowed"
          onClick={onComplete}
          disabled={paid < grandTotal || paid === 0}
        >
          Complete Split Payment
        </button>
      </motion.div>
    </div>
  );
}