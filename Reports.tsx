import { useState, useEffect } from 'react';

export default function Reports() {
  const [activeTab, setActiveTab] = useState<'sales' | 'bill' | 'daily' | 'vendor'>('sales');
  const [allSales, setAllSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [appliedFrom, setAppliedFrom] = useState('');
  const [appliedTo, setAppliedTo] = useState('');
  const [loading, setLoading] = useState(true);
  const [dailySummary, setDailySummary] = useState(null);
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    const fetchSales = async () => {
      setLoading(true);
      try {
        if (window.api?.getSales) {
          const sales = await window.api.getSales();
          setAllSales(sales || []);
          setFilteredSales(sales || []);

          const today = new Date().toISOString().split('T')[0];
          const todaySales = sales.filter(s => s.date.startsWith(today));
          const cash = todaySales.filter(s => s.paymentMode === 'cash').reduce((sum, s) => sum + Number(s.grandTotal || 0), 0);
          const upi = todaySales.filter(s => s.paymentMode === 'upi').reduce((sum, s) => sum + Number(s.grandTotal || 0), 0);
          const card = todaySales.filter(s => s.paymentMode === 'card').reduce((sum, s) => sum + Number(s.grandTotal || 0), 0);

          setDailySummary({
            date: today,
            totalBills: todaySales.length,
            totalAmount: todaySales.reduce((sum, s) => sum + Number(s.grandTotal || 0), 0).toFixed(2),
            cash: cash.toFixed(2),
            upi: upi.toFixed(2),
            card: card.toFixed(2),
          });

          const productCount = {};
          sales.forEach(s => {
            const items = JSON.parse(s.items || '[]');
            items.forEach(item => {
              productCount[item.name] = (productCount[item.name] || 0) + item.qty;
            });
          });
          const sorted = Object.entries(productCount)
  .sort((a: any, b: any) => Number(b[1]) - Number(a[1]))
  .slice(0, 10);
          setTopProducts(sorted);
        }
      } catch (err) {
        console.error('Failed to fetch reports data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSales();
  }, []);

  const applyFilter = () => {
    if (!fromDate && !toDate) {
      setFilteredSales(allSales);
      setAppliedFrom('');
      setAppliedTo('');
      return;
    }

    const filtered = allSales.filter(s => {
      const saleDate = new Date(s.date).toISOString().split('T')[0];
      return (!fromDate || saleDate >= fromDate) && (!toDate || saleDate <= toDate);
    });

    setFilteredSales(filtered);
    setAppliedFrom(fromDate);
    setAppliedTo(toDate);
  };

  const exportCSV = () => {
    if (filteredSales.length === 0) return alert("No data to export");

    const headers = ['ID', 'Date', 'Total', 'Payment', 'Customer Phone', 'Items'];
    const rows = filteredSales.map(r => [
      r.id,
      new Date(r.date).toLocaleString(),
      Number(r.grandTotal || 0).toFixed(2),
      r.paymentMode,
      r.customerPhone || '',
      JSON.parse(r.items || '[]').map(i => `${i.name} x${i.qty}`).join(', ')
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading reports...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Reports</h1>

      {/* Date Range Filter */}
      <div className="flex flex-wrap gap-4 mb-6 items-end">
        <div>
          <label className="block text-sm text-gray-600 mb-1">From Date</label>
          <input
            type="date"
            className="border rounded px-3 py-2"
            value={fromDate}
            onChange={e => setFromDate(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">To Date</label>
          <input
            type="date"
            className="border rounded px-3 py-2"
            value={toDate}
            onChange={e => setToDate(e.target.value)}
          />
        </div>
        <button
          className="px-6 py-2 bg-sky-600 text-white rounded hover:bg-sky-700 transition"
          onClick={applyFilter}
        >
          Apply / Create
        </button>
        <button
          className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
          onClick={exportCSV}
        >
          Export CSV
        </button>
      </div>

      {appliedFrom || appliedTo ? (
        <p className="mb-4 text-gray-600">
          Showing data from <strong>{appliedFrom || 'Beginning'}</strong> to <strong>{appliedTo || 'Today'}</strong>
        </p>
      ) : null}

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b">
        <button className={`px-6 py-2 font-medium ${activeTab === 'sales' ? 'border-b-4 border-sky-600 text-sky-600' : 'text-gray-500'}`} onClick={() => setActiveTab('sales')}>Sales Summary</button>
        <button className={`px-6 py-2 font-medium ${activeTab === 'bill' ? 'border-b-4 border-sky-600 text-sky-600' : 'text-gray-500'}`} onClick={() => setActiveTab('bill')}>Bill to Bill</button>
        <button className={`px-6 py-2 font-medium ${activeTab === 'daily' ? 'border-b-4 border-sky-600 text-sky-600' : 'text-gray-500'}`} onClick={() => setActiveTab('daily')}>Daily Closing</button>
        <button className={`px-6 py-2 font-medium ${activeTab === 'vendor' ? 'border-b-4 border-sky-600 text-sky-600' : 'text-gray-500'}`} onClick={() => setActiveTab('vendor')}>Top Selling</button>
      </div>

      {/* Sales Summary */}
      {activeTab === 'sales' && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Sales Summary</h2>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-3 text-left">ID</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-right">Total</th>
                <th className="p-3 text-left">Payment</th>
                <th className="p-3 text-left">Customer</th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.map(r => (
                <tr key={r.id} className="border-b">
                  <td className="p-3">{r.id}</td>
                  <td className="p-3">{new Date(r.date).toLocaleString()}</td>
                  <td className="p-3 text-right">₹{Number(r.grandTotal || 0).toFixed(2)}</td>
                  <td className="p-3">{r.paymentMode}</td>
                  <td className="p-3">{r.customerPhone || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Bill to Bill */}
      {activeTab === 'bill' && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Bill to Bill Report</h2>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-3 text-left">Bill ID</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-right">Amount</th>
                <th className="p-3 text-left">Payment</th>
                <th className="p-3 text-left">Customer</th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.map(r => (
                <tr key={r.id} className="border-b">
                  <td className="p-3 font-bold">#{r.id}</td>
                  <td className="p-3">{new Date(r.date).toLocaleString()}</td>
                  <td className="p-3 text-right">₹{Number(r.grandTotal || 0).toFixed(2)}</td>
                  <td className="p-3">{r.paymentMode}</td>
                  <td className="p-3">{r.customerPhone || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Daily Closing */}
      {activeTab === 'daily' && (
        <div className="bg-white rounded-xl p-6 shadow">
          <h2 className="text-xl font-bold mb-4">Daily Closing Report - {dailySummary?.date || 'Today'}</h2>
          {dailySummary ? (
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p><strong>Total Bills:</strong> {dailySummary.totalBills}</p>
                <p><strong>Total Sales:</strong> ₹{dailySummary.totalAmount}</p>
              </div>
              <div>
                <p><strong>Cash:</strong> ₹{dailySummary.cash}</p>
                <p><strong>UPI:</strong> ₹{dailySummary.upi}</p>
                <p><strong>Card:</strong> ₹{dailySummary.card}</p>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">No data for today yet</p>
          )}
          <p className="mt-4 text-green-600 font-semibold">✅ Cash Counter Match Ready</p>
          <button className="mt-4 px-6 py-2 bg-green-600 text-white rounded">Print Closing Report</button>
        </div>
      )}

      {/* Top Selling */}
      {activeTab === 'vendor' && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Top Selling Products</h2>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-3 text-left">Product</th>
                <th className="p-3 text-center">Qty Sold</th>
                <th className="p-3 text-center">Rank</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map(([name, qty], idx) => (
                <tr key={name} className="border-b">
                  <td className="p-3 font-medium">{name}</td>
                  <td className="p-3 text-center">{qty}</td>
                  <td className="p-3 text-center">#{idx + 1}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}