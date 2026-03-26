import { useState } from "react";
import { motion } from "framer-motion";

export default function GRNModal({ purchase, onClose, onComplete }) {
  const [items, setItems] = useState(purchase.items || []);
  const [freight, setFreight] = useState(0);
  const [freightGst, setFreightGst] = useState(5);
  const [discount, setDiscount] = useState(0);

  const subtotal = items.reduce((sum, i) => sum + i.purchasePrice * i.qty, 0);
  const itemGst = items.reduce((sum, i) => sum + (i.purchasePrice * i.qty * i.gstRate / 100), 0);
  const freightGstAmount = freight * (freightGst / 100);
  const grandTotal = subtotal + itemGst + freight + freightGstAmount - discount;

  const updateQty = (index, newQty) => {
    const updated = [...items];
    updated[index].qty = Math.max(1, newQty);
    setItems(updated);
  };

  const completeGRN = async () => {
    await window.api.createGRN({
      purchase_id: purchase.id,
      items: items,
      total: grandTotal,
      freight,
      discount
    });

    // 🔥 Stock update + audit log
    items.forEach(item => {
      window.api.addStockMovement({
        barcode: item.barcode,
        type: "purchase",
        qty: item.qty,
        note: `GRN for invoice #${purchase.invoiceNo}`,
        user: "Admin"
      });
    });

    onComplete();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[70]">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl p-8 w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        <h2 className="text-3xl font-bold mb-2">GRN Verification</h2>
        <p className="text-gray-500 mb-8">Invoice #{purchase.invoiceNo} • {purchase.supplier}</p>

        {/* Items Table */}
        <div className="border rounded-2xl overflow-hidden mb-8">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-4 text-left">Item</th>
                <th className="p-4 text-center">Qty</th>
                <th className="p-4 text-right">Purchase Price</th>
                <th className="p-4 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={index} className="border-t">
                  <td className="p-4">{item.name}</td>
                  <td className="p-4 text-center">
                    <input type="number" value={item.qty} onChange={(e) => updateQty(index, Number(e.target.value))} className="w-20 text-center border rounded" />
                  </td>
                  <td className="p-4 text-right">₹{item.purchasePrice}</td>
                  <td className="p-4 text-right font-medium">₹{(item.purchasePrice * item.qty).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Extra Charges */}
        <div className="grid grid-cols-3 gap-6 bg-gray-50 p-6 rounded-2xl mb-8">
          <div>
            <p className="text-sm text-gray-600 mb-1">Freight Charges</p>
            <input type="number" value={freight} onChange={(e) => setFreight(Number(e.target.value))} className="w-full p-4 border rounded-2xl" />
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">GST on Freight (%)</p>
            <input type="number" value={freightGst} onChange={(e) => setFreightGst(Number(e.target.value))} className="w-full p-4 border rounded-2xl" />
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Discount on Bill</p>
            <input type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="w-full p-4 border rounded-2xl" />
          </div>
        </div>

        {/* Final Totals */}
        <div className="bg-sky-50 p-6 rounded-2xl text-lg">
          <div className="flex justify-between mb-2"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between mb-2"><span>Item GST</span><span>₹{itemGst.toFixed(2)}</span></div>
          <div className="flex justify-between mb-2"><span>Freight + GST</span><span>₹{(freight + freightGstAmount).toFixed(2)}</span></div>
          <div className="flex justify-between mb-2"><span>Discount</span><span>- ₹{discount.toFixed(2)}</span></div>
          <hr className="my-4" />
          <div className="flex justify-between font-bold text-2xl">
            <span>Final Net Amount</span>
            <span>₹{grandTotal.toFixed(2)}</span>
          </div>
        </div>

        <div className="flex gap-4 mt-10">
          <button onClick={onClose} className="flex-1 py-5 bg-gray-200 rounded-3xl text-lg">Cancel</button>
          <button onClick={completeGRN} className="flex-1 py-5 bg-green-600 text-white rounded-3xl text-lg font-medium">✅ Complete GRN & Add Stock</button>
        </div>
      </motion.div>
    </div>
  );
}