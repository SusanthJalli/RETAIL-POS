import { useState, useEffect } from "react";

export default function AuditTrail() {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    loadAuditLogs();
  }, []);

  const loadAuditLogs = async () => {
    if (window.api?.getAuditLogs) {
      const data = await window.api.getAuditLogs();
      setLogs(data);
      setFilteredLogs(data);
    }
  };

  const applyFilters = () => {
    let result = logs;

    if (search) {
      const term = search.toLowerCase();
      result = result.filter(log =>
        log.action.toLowerCase().includes(term) ||
        log.user.toLowerCase().includes(term) ||
        log.details.toLowerCase().includes(term)
      );
    }

    if (fromDate) {
      result = result.filter(log => new Date(log.date) >= new Date(fromDate));
    }
    if (toDate) {
      result = result.filter(log => new Date(log.date) <= new Date(toDate));
    }

    setFilteredLogs(result);
  };

  const exportCSV = () => {
    const csvContent = [
      ["Date", "User", "Action", "Details"],
      ...filteredLogs.map(log => [
        new Date(log.date).toLocaleString(),
        log.user,
        log.action,
        log.details
      ])
    ]
      .map(row => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SB_Audit_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-4xl font-bold text-sky-700 mb-8">Audit Trail - All Changes</h1>

      {/* Filters */}
      <div className="bg-white rounded-3xl shadow p-6 mb-8 flex gap-4 flex-wrap">
        <input
          type="text"
          placeholder="Search action / user / details"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 p-4 border rounded-2xl"
        />
        <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="p-4 border rounded-2xl" />
        <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="p-4 border rounded-2xl" />
        <button onClick={applyFilters} className="px-8 py-4 bg-sky-600 text-white rounded-2xl hover:bg-sky-700">Apply Filters</button>
        <button onClick={exportCSV} className="px-8 py-4 bg-green-600 text-white rounded-2xl hover:bg-green-700">Export CSV</button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-6 text-left">Date</th>
              <th className="p-6 text-left">User</th>
              <th className="p-6 text-left">Action</th>
              <th className="p-6 text-left">Details</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length > 0 ? (
              filteredLogs.map((log, i) => (
                <tr key={i} className="border-t hover:bg-gray-50">
                  <td className="p-6">{new Date(log.date).toLocaleString()}</td>
                  <td className="p-6 font-medium">{log.user}</td>
                  <td className="p-6">{log.action}</td>
                  <td className="p-6 text-sm text-gray-600">{log.details}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="p-12 text-center text-gray-500">No audit logs found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}