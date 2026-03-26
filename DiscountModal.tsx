import { useState } from "react";
import { motion } from "framer-motion";

interface DiscountModalProps {
  title: string;
  onApply: (type: "percent" | "fixed", value: number) => void;
  onClose: () => void;
}

export default function DiscountModal({ title, onApply, onClose }: DiscountModalProps) {
  const [type, setType] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState<number>(0);

  const handleApply = () => {
    if (value > 0) {
      onApply(type, value);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0, y: 50 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="bg-white/95 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl border border-gray-200"
      >
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
          {title}
        </h2>

        <div className="flex gap-3 mb-6 justify-center">
          <button
            className={`flex-1 py-3 px-5 rounded-xl font-medium transition-all duration-200 ${
              type === "percent" ? "bg-indigo-600 text-white shadow-md" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
            onClick={() => setType("percent")}
          >
            Percentage (%)
          </button>
          <button
            className={`flex-1 py-3 px-5 rounded-xl font-medium transition-all duration-200 ${
              type === "fixed" ? "bg-indigo-600 text-white shadow-md" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
            onClick={() => setType("fixed")}
          >
            Fixed Amount (₹)
          </button>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Enter {type === "percent" ? "Percentage" : "Amount"}
          </label>
          <input
            type="number"
            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-lg text-center"
            placeholder={type === "percent" ? "e.g. 10 for 10%" : "e.g. 200"}
            value={value || ""}
            onChange={(e) => setValue(Number(e.target.value) || 0)}
            min="0"
            max={type === "percent" ? 100 : undefined}
            step={type === "percent" ? "0.1" : "1"}
          />
        </div>

        <div className="flex gap-3">
          <button
            className="flex-1 py-3 px-5 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium rounded-xl transition-all"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="flex-1 py-3 px-5 bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleApply}
            disabled={value <= 0}
          >
            Apply Discount
          </button>
        </div>
      </motion.div>
    </div>
  );
}