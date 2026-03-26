import { useState, useEffect } from "react";
import GRNVerificationModal from "./GRNVerificationModal";

export default function PendingGRN() {
  const [pendingGRNs, setPendingGRNs] = useState([]);
  const [selectedGRN, setSelectedGRN] = useState(null);

  useEffect(() => {
    // Replace with your actual API call
    window.api.getPendingGRNs?.().then(setPendingGRNs);
  }, []);

  const handleVerify = (grn) => {
    setSelectedGRN(grn);
  };

  const handleComplete = () => {
    setSelectedGRN(null);
    // Refresh list after verification
    window.api.getPendingGRNs?.().then(setPendingGRNs);
  };

  return (
    <div className="bg-white rounded-3xl shadow p-8">
      <h2 className="text-2xl font-bold mb-6">Pending GRNs</h2>

      {pendingGRNs.length === 0 ? (
        <p className="text-gray-500 py-12 text-center text-lg">
          No pending GRNs at the moment
        </p>
      ) : (
        <div className="space-y-6">
          {pendingGRNs.map((grn) => (
            <div
              key={grn.id}
              className="border rounded-2xl p-6 hover:shadow-md transition bg-gray-50"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-lg">
                    GRN #{grn.id} — Invoice: {grn.invoiceNo}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Supplier: {grn.vendorName || "Unknown"} • Date: {grn.date}
                  </p>
                </div>
                <button
                  onClick={() => handleVerify(grn)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
                >
                  Verify GRN
                </button>
              </div>

              <div className="mt-4 text-sm text-gray-700">
                {grn.items.length} items • Total: ₹{grn.grandTotal?.toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedGRN && (
        <GRNVerificationModal
          grn={selectedGRN}
          onClose={() => setSelectedGRN(null)}
          onComplete={handleComplete}
        />
      )}
    </div>
  );
}