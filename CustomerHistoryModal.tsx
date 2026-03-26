import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function CustomerHistoryModal({ phone, balance, onClose, onViewBill }) {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBills = async () => {
      if (!phone) {
        setLoading(false);
        return;
      }
      try {
        const data = await window.api.getSalesByPhone(phone.trim());
        setBills(data || []);
      } catch (e) {
        console.error("Failed to fetch history:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchBills();
  }, [phone]);

  if (loading) {
    return <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 text-white">Loading...</div>;
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-3xl p-6 w-full max-w-xl max-h-[85vh] overflow-y-auto shadow-2xl"
      >
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-2xl font-bold">History — {phone}</h2>
          <button onClick={onClose} className="text-3xl text-red-500 hover:text-red-700">×</button>
        </div>

        {balance > 0 && (
          <div className="bg-red-50 border border-red-200 p-3 rounded-2xl mb-5 text-red-700 font-medium">
            Outstanding Balance: ₹{balance.toFixed(2)}
          </div>
        )}

        {bills.length === 0 ? (
          <div className="text-center py-10 text-gray-400">No bills found for this customer</div>
        ) : (
          bills.map((bill) => {
            const items = Array.isArray(bill.items) ? bill.items : JSON.parse(bill.items || '[]');
            const discount = bill.discount ? JSON.parse(bill.discount) : { value: 0 };
            const isAdvance = bill.paymentMode === 'Advance';

            return (
              <div key={bill.id} className="border border-gray-200 rounded-2xl p-5 mb-5">
                <div className="flex justify-between mb-3">
                  <div>
                    <p className="font-bold">Bill #{bill.id}</p>
                    <p className="text-xs text-gray-500">{new Date(bill.date).toLocaleString()}</p>
                  </div>
                  <p className="font-bold text-xl">₹{Number(bill.grandTotal).toFixed(2)}</p>
                </div>

                {isAdvance && (
                  <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl mb-4 text-sm">
                    Advance Received — Due: ₹{Number(bill.dueAmount || 0).toFixed(2)}
                  </div>
                )}

                <div className="text-sm mb-3">
                  Payment: <span className="font-medium">{bill.paymentMode}</span>
                </div>

                <div className="border-t pt-3 text-sm space-y-1">
                  {items.map((i, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>{i.name} × {i.qty}</span>
                      <span>₹{(i.mrp * i.qty).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {discount.value > 0 && (
                  <p className="mt-2 text-sm text-gray-600">
                    Discount: {discount.value}{discount.type === "percent" ? '%' : '₹'}
                  </p>
                )}

                <button
                  onClick={() => onViewBill(bill.id)}
                  className="mt-5 w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-2xl text-sm font-medium"
                >
                  View Full Bill
                </button>
              </div>
            );
          })
        )}

        <button
          onClick={onClose}
          className="mt-4 w-full bg-gray-200 hover:bg-gray-300 py-3 rounded-2xl text-lg font-medium"
        >
          Close
        </button>
      </motion.div>
    </div>
  );
}