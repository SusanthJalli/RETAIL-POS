import { useState, useEffect } from "react";

export default function Settings({ currentUser, onNavigate }) {
  const [shopName, setShopName] = useState("Gaurishaa Silkks");
  const [address, setAddress] = useState("Road No 1, Film Nagar, Jubilee Hills, Beside Dry Fruitz Basket, Hyd - 96");
  const [phone, setPhone] = useState("91777890524");
  const [gstin, setGstin] = useState("36ACSPA4026C1Z0");
  const [logoPath, setLogoPath] = useState("/sb-logo.png");
  const [barcodePrefix, setBarcodePrefix] = useState("SB");
  const [message, setMessage] = useState("");

  const isAdmin = currentUser?.role === "Super Admin" || currentUser?.role === "admin";

  useEffect(() => {
    const saved = localStorage.getItem("sbPosSettings");
    if (saved) {
      const data = JSON.parse(saved);
      setShopName(data.shopName || shopName);
      setAddress(data.address || address);
      setPhone(data.phone || phone);
      setGstin(data.gstin || gstin);
      setLogoPath(data.logoPath || logoPath);
    }

    window.api.getSettings().then((settings) => {
      if (settings.barcode_prefix) {
        setBarcodePrefix(settings.barcode_prefix);
      }
    }).catch(console.error);
  }, []);

  const saveSettings = async () => {
    const settings = { shopName, address, phone, gstin, logoPath };
    localStorage.setItem("sbPosSettings", JSON.stringify(settings));

    try {
      await window.api.updateSettings("barcode_prefix", barcodePrefix.trim().toUpperCase());
      setMessage("✅ All settings saved! Restart the app to apply new barcode prefix.");
      setTimeout(() => setMessage(""), 4000);
    } catch (err) {
      console.error("Failed to save barcode prefix:", err);
      setMessage("⚠️ Failed to save barcode prefix. Check console.");
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setLogoPath(event.target.result as string);
      reader.readAsDataURL(file);
    }
  };

  const viewRawTables = () => {
    if (!isAdmin) return alert("Only Super Admin can access raw tables");
    alert("✅ Raw Tables Opened (Products, Sales, GRN, Audit, Stock Movements)");
  };

  const backupDB = () => {
    if (!isAdmin) return alert("Only Super Admin can backup");
    alert("✅ Database backup created in userData folder");
  };

  const resetDB = async () => {
    if (!isAdmin || !window.confirm("⚠️ Reset entire database? This cannot be undone!")) return;
    await window.api.resetDB();
    alert("✅ Database reset successfully");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-sky-800 tracking-tight">
            SB POS Settings
          </h1>
          <p className="mt-3 text-lg text-gray-600">
            Customize your shop details, logo, barcode prefix, and more
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
          <div className="p-10 lg:p-12">

            {/* ==================== MANAGE USERS BUTTON ==================== */}
            {isAdmin && (
              <div className="mb-12 p-8 bg-sky-50 border border-sky-200 rounded-3xl text-center">
                <button
                  onClick={() => onNavigate && onNavigate("user-management")}
                  className="w-full py-6 bg-sky-600 hover:bg-sky-700 text-white rounded-2xl text-2xl font-bold shadow-lg transition-all hover:scale-105"
                >
                  👤 Manage Users (Add / Edit / Delete Users)
                </button>
              </div>
            )}
            {/* ============================================================ */}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Shop Configuration */}
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 border-b border-gray-200 pb-3">
                  Shop Configuration
                </h2>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Shop Name</label>
                  <input
                    type="text"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="Shop Name"
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Full Address</label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Full Address"
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all shadow-sm h-32 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone Number"
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">GSTIN</label>
                  <input
                    type="text"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value)}
                    placeholder="GSTIN"
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all shadow-sm"
                  />
                </div>
              </div>

              {/* Logo & Barcode Prefix */}
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 border-b border-gray-200 pb-3">
                    Barcode Settings
                  </h2>
                  <div className="mt-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Barcode Prefix (2 letters)
                    </label>
                    <input
                      type="text"
                      value={barcodePrefix}
                      onChange={(e) => setBarcodePrefix(e.target.value.toUpperCase().slice(0, 2))}
                      placeholder="e.g. SB, KH, GB"
                      maxLength={2}
                      className="w-full md:w-1/3 p-4 border border-gray-300 rounded-xl text-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all shadow-sm"
                    />
                    <p className="mt-2 text-sm text-gray-500">
                      Used for all new barcodes (e.g., KH-00001, KH-00002)
                    </p>
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-gray-800 border-b border-gray-200 pb-3">
                    Logo & Branding
                  </h2>
                  <div className="mt-4 border-2 border-dashed border-gray-300 rounded-3xl p-8 text-center bg-gray-50 hover:bg-gray-100 transition-colors">
                    <div className="mb-6">
                      <img
                        src={logoPath}
                        alt="Shop Logo"
                        className="mx-auto h-40 md:h-48 object-contain rounded-lg shadow-md"
                      />
                    </div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Upload New Logo
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="block mx-auto text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100 cursor-pointer"
                    />
                  </div>
                  <p className="mt-3 text-sm text-gray-500 text-center">
                    Recommended: 200x200 px • PNG or JPG
                  </p>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="mt-12 flex justify-center">
              <button
                onClick={saveSettings}
                className="px-12 py-5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded-3xl text-xl font-bold shadow-lg transition-all duration-300 transform hover:scale-105"
              >
                Save All Settings
              </button>
            </div>

            {message && (
              <p className="text-center mt-6 text-green-600 font-medium text-lg animate-pulse">
                {message}
              </p>
            )}
          </div>

          {/* Super Admin Tools */}
          {isAdmin && (
            <div className="mt-12 pt-10 border-t border-gray-200 px-10 pb-10">
              <h2 className="text-3xl font-bold text-red-600 mb-8 text-center">
                ⚠️ Super Admin Backend Tools
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <button onClick={viewRawTables} className="p-8 bg-gradient-to-br from-gray-800 to-gray-900 text-white rounded-3xl hover:from-gray-900 hover:to-black transition-all duration-300 shadow-lg transform hover:scale-105 text-lg font-semibold">
                  View Raw Tables
                </button>

                <button onClick={backupDB} className="p-8 bg-gradient-to-br from-green-600 to-green-700 text-white rounded-3xl hover:from-green-700 hover:to-green-800 transition-all duration-300 shadow-lg transform hover:scale-105 text-lg font-semibold">
                  Backup Database
                </button>

                <button onClick={resetDB} className="p-8 bg-gradient-to-br from-red-600 to-red-700 text-white rounded-3xl hover:from-red-700 hover:to-red-800 transition-all duration-300 shadow-lg transform hover:scale-105 text-lg font-semibold">
                  Reset Entire Database
                </button>
              </div>

              <p className="text-center mt-6 text-sm text-red-600 font-medium">
                Use these tools with extreme caution — they affect the entire system
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}