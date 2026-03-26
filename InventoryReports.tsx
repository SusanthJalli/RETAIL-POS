import { useEffect, useState } from "react";

export default function InventoryReports() {
  const [movements, setMovements] = useState([]);
  const [purchases, setPurchases] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const m = await window.api.getStockMovements();
    const p = await window.api.getPurchases();

    setMovements(m || []);
    setPurchases(p || []);
  };

  return (
    <div className="p-8">

      <h1 className="text-3xl font-bold mb-6 text-sky-700">
        Inventory Reports
      </h1>

      {/* STOCK MOVEMENT */}
      <div className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Stock Movement</h2>

        {movements.map((m) => (
          <div key={m.id} className="border p-3 mb-2 rounded">
            <strong>{m.barcode}</strong> | {m.type} | Qty: {m.qty}
          </div>
        ))}
      </div>

      {/* PURCHASE */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Purchase History</h2>

        {purchases.map((p) => (
          <div key={p.id} className="border p-3 mb-2 rounded">
            {p.name} | Qty: {p.qty} | ₹{p.total}
          </div>
        ))}
      </div>
    </div>
  );
}