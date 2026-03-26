import { useState, useEffect } from 'react';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        if (window.api?.getCustomers) {
          const data = await window.api.getCustomers();
          console.log('Raw customers data from DB:', data);
          setCustomers(Array.isArray(data) ? data : []);
        } else {
          setError('SQLite API not available');
        }
      } catch (err) {
        console.error('Failed to load customers:', err);
        setError('Failed to load customer data');
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading customers...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-600 font-medium">{error}</div>;
  }

  if (customers.length === 0) {
    return <div className="p-8 text-center text-gray-500">No customer purchases recorded yet</div>;
  }

  return (
    <div className="p-6 sm:p-8 overflow-y-auto">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-800">Customers</h1>

      <div className="bg-white/60 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-sky-600 text-white">
              <tr>
                <th className="px-6 py-4 text-left">Phone</th>
                <th className="px-6 py-4 text-left">Name</th>
                <th className="px-6 py-4 text-center">Number of Bills</th>
                <th className="px-6 py-4 text-right">Total Purchase</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((cust, index) => (
                <tr key={cust.customerPhone || `cust-${index}`} className="border-b border-gray-200 hover:bg-white/50 transition-colors">
                  <td className="px-6 py-4 font-medium">{cust.customerPhone || '—'}</td>
                  <td className="px-6 py-4">{cust.customerName || '—'}</td>
                  <td className="px-6 py-4 text-center">{cust.billsCount || 0}</td>
                  <td className="px-6 py-4 text-right font-semibold text-green-700">
                    ₹{Number(cust.totalSales || 0).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      className="text-sky-600 hover:text-sky-800 font-medium"
                      onClick={() => window.openHistory?.(cust.customerPhone)}
                    >
                      View History
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 text-sm text-gray-600 bg-gray-50 border-t border-gray-200">
          Total Customers: {customers.length} | Total Sales: ₹{customers.reduce((sum, c) => sum + Number(c.totalSales || 0), 0).toFixed(2)}
        </div>
      </div>
    </div>
  );
}