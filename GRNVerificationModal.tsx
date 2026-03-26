import { useState } from "react";

export default function GRNVerificationModal({ grn, onClose, onComplete }) {
  const [items, setItems] = useState(
    grn.items.map((item) => ({
      ...item,
      receivedQty: item.receivedQty || item.qty,
      inlineDiscount: item.inlineDiscount || 0,
    }))
  );

  const [billDiscountPercent, setBillDiscountPercent] = useState(0);
  const [freight, setFreight] = useState(0);
  const [freightGstRate, setFreightGstRate] = useState(5);

  // Real-time totals calculation
  const calculateTotals = () => {
    let subtotal = 0;
    let itemGstTotal = 0;
    let totalQty = 0;
    let totalInlineDiscount = 0;

    items.forEach((item) => {
      const qty = item.receivedQty || 0;
      const price = Number(item.purchasePrice) || 0;
      const disc = item.inlineDiscount || 0;

      const gross = qty * price;
      const itemDiscAmount = gross * (disc / 100);
      const taxable = gross - itemDiscAmount;
      const gstAmount = taxable * ((item.gstRate || 5) / 100);

      subtotal += taxable;
      itemGstTotal += gstAmount;
      totalQty += qty;
      totalInlineDiscount += itemDiscAmount;
    });

    const billDiscAmount = subtotal * (billDiscountPercent / 100);
    const taxableAfterBillDisc = subtotal - billDiscAmount;
    const freightGstAmount = freight * (freightGstRate / 100);

    const grandTotal = taxableAfterBillDisc + itemGstTotal + freight + freightGstAmount;

    const totalDiscount = totalInlineDiscount + billDiscAmount;

    return {
      totalQty,
      subtotal: subtotal.toFixed(2),
      itemGstTotal: itemGstTotal.toFixed(2),
      totalDiscount: totalDiscount.toFixed(2),
      billDiscAmount: billDiscAmount.toFixed(2),
      freight,
      freightGstAmount: freightGstAmount.toFixed(2),
      grandTotal: grandTotal.toFixed(2),
    };
  };

  const totals = calculateTotals();

  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = Number(value) || 0;
    setItems(updated);
  };

  const handleComplete = async () => {
    try {
      await window.api.verifyGRN({
        grnId: grn.id,
        items,
        billDiscountPercent,
        billDiscountAmount: Number(totals.billDiscAmount),
        freight,
        freightGstRate,
        freightGstAmount: Number(totals.freightGstAmount),
        finalGrandTotal: Number(totals.grandTotal),
        status: "completed",
        verifiedAt: new Date().toISOString(),
      });

      alert("✅ GRN completed & stock updated!");
      onComplete();
      onClose();
    } catch (err) {
      console.error(err);
      alert("Error completing GRN");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[90]">
      <div className="bg-white w-[96vw] h-[96vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Fixed Header */}
        <div className="p-4 border-b bg-gray-50 flex justify-between items-center shrink-0">
          <h2 className="text-2xl font-bold">
            Verify GRN #{grn.id} — Invoice: {grn.invoiceNo}
          </h2>
          <button
            onClick={onClose}
            className="text-4xl text-gray-500 hover:text-gray-800 px-4"
          >
            ×
          </button>
        </div>

        {/* Scrollable Table – only this part scrolls vertically */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="overflow-x-auto border rounded-xl">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 sticky top-0 z-10">
                <tr>
                  <th className="p-3 text-left font-medium min-w-[120px]">Barcode</th>
                  <th className="p-3 text-left font-medium min-w-[180px]">Item Name</th>
                  <th className="p-3 text-left font-medium min-w-[120px]">Department</th>
                  <th className="p-3 text-left font-medium min-w-[120px]">Category</th>
                  <th className="p-3 text-left font-medium min-w-[100px]">Group</th>
                  <th className="p-3 text-left font-medium min-w-[80px]">HSN</th>
                  <th className="p-3 text-center font-medium min-w-[70px]">GST %</th>
                  <th className="p-3 text-center font-medium min-w-[90px]">Ordered Qty</th>
                  <th className="p-3 text-center font-medium min-w-[100px]">Received Qty</th>
                  <th className="p-3 text-right font-medium min-w-[90px]">Price</th>
                  <th className="p-3 text-center font-medium min-w-[100px]">Inline Disc %</th>
                  <th className="p-3 text-right font-medium min-w-[110px]">Line Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => {
                  const lineAmount = (
                    (item.receivedQty || 0) *
                    (Number(item.purchasePrice) || 0) *
                    (1 - (item.inlineDiscount || 0) / 100)
                  ).toFixed(2);

                  return (
                    <tr key={index} className="border-t hover:bg-gray-50">
                      <td className="p-3 font-mono text-sm">{item.barcode || "—"}</td>
                      <td className="p-3 font-medium">{item.name}</td>
                      <td className="p-3">{item.department || "—"}</td>
                      <td className="p-3">{item.category || "—"}</td>
                      <td className="p-3">{item.group || "—"}</td>
                      <td className="p-3 font-mono">{item.hsn || "—"}</td>
                      <td className="p-3 text-center">{item.gstRate || 5}%</td>
                      <td className="p-3 text-center">{item.qty}</td>
                      <td className="p-3 text-center">
                        <input
                          type="number"
                          value={item.receivedQty}
                          onChange={(e) => updateItem(index, "receivedQty", e.target.value)}
                          className="w-20 text-center border rounded p-1"
                        />
                      </td>
                      <td className="p-3 text-right">
                        ₹{(Number(item.purchasePrice) || 0).toFixed(2)}
                      </td>
                      <td className="p-3 text-center">
                        <input
                          type="number"
                          value={item.inlineDiscount}
                          onChange={(e) => updateItem(index, "inlineDiscount", e.target.value)}
                          className="w-16 text-center border rounded p-1"
                        />
                      </td>
                      <td className="p-3 text-right font-medium">₹{lineAmount}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Fixed Bottom Section – always visible */}
        <div className="shrink-0 bg-gray-50 border-t p-6">
          {/* Totals */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6 text-center">
            <div>
              <p className="text-sm text-gray-600">Total Qty</p>
              <p className="text-2xl font-bold">{totals.totalQty}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Subtotal</p>
              <p className="text-2xl font-bold">₹{totals.subtotal}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Item GST</p>
              <p className="text-2xl font-bold">₹{totals.itemGstTotal}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Discount</p>
              <p className="text-2xl font-bold text-red-600">-₹{totals.totalDiscount}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Freight</p>
              <p className="text-2xl font-bold">₹{totals.freight.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">GST on Freight</p>
              <p className="text-2xl font-bold">₹{totals.freightGstAmount}</p>
            </div>
            <div className="col-span-2 md:col-span-4 bg-green-50 p-6 rounded-xl mt-4">
              <p className="text-lg text-gray-700">Final GRN Grand Total</p>
              <p className="text-4xl font-extrabold text-green-700">₹{totals.grandTotal}</p>
            </div>
          </div>

          {/* Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm mb-2">Bill Discount (%)</label>
              <input
                type="number"
                value={billDiscountPercent}
                onChange={(e) => setBillDiscountPercent(Number(e.target.value) || 0)}
                className="w-full p-3 border rounded-xl text-lg"
              />
            </div>
            <div>
              <label className="block text-sm mb-2">Freight Charge</label>
              <input
                type="number"
                value={freight}
                onChange={(e) => setFreight(Number(e.target.value) || 0)}
                className="w-full p-3 border rounded-xl text-lg"
              />
            </div>
            <div>
              <label className="block text-sm mb-2">GST % on Freight</label>
              <input
                type="number"
                value={freightGstRate}
                onChange={(e) => setFreightGstRate(Number(e.target.value) || 5)}
                className="w-full p-3 border rounded-xl text-lg"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-6 mt-6">
            <button
              onClick={onClose}
              className="flex-1 py-4 bg-gray-200 rounded-xl text-lg font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleComplete}
              className="flex-1 py-4 bg-green-600 text-white rounded-xl text-lg font-medium"
            >
              Complete GRN & Update Stock
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}