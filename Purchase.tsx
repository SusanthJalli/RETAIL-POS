import { useState, useEffect } from "react";
import AddPurchaseItemModal from "../components/pos/AddPurchaseItemModal";
import PendingGRN from "./PendingGRN";

export default function Purchase() {
  const [tab, setTab] = useState("purchase-entry");
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [supplierMode, setSupplierMode] = useState("list");
  const [departments, setDepartments] = useState([]);
  const [groups, setGroups] = useState([]);
  const [categories, setCategories] = useState([]);
  const [colours, setColours] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [designs, setDesigns] = useState([]);

  const [purchase, setPurchase] = useState({
    vendorId: "",
    invoiceNo: "",
    date: new Date().toISOString().slice(0, 10),
    items: [],
    subtotal: 0,
    gstAmount: 0,
    grandTotal: 0,
  });

  const [showLineModal, setShowLineModal] = useState(false);
  const [showSupplierForm, setShowSupplierForm] = useState(false);

  const [supplierForm, setSupplierForm] = useState({
    name: "",
    gstin: "",
    mobile: "",
    address: "",
    state: "",
    country: "",
    accountDetails: "",
    code: "",
  });

  // Validation errors
  const [errors, setErrors] = useState({
    supplier: false,
    invoiceNo: false,
    date: false,
    items: false,
  });

  // Master popup states
  const [showMasterPopup, setShowMasterPopup] = useState(false);
  const [masterType, setMasterType] = useState("");
  const [masterMode, setMasterMode] = useState("list");
  const [masterForm, setMasterForm] = useState({ name: "", code: "" });

  useEffect(() => {
    window.api?.getVendors?.().then(setVendors);
    window.api?.getProducts?.().then(setProducts);
    window.api.getDepartments().then(setDepartments);
    window.api.getGroups().then(setGroups);
    window.api.getCategories().then(setCategories);
    window.api.getColours().then(setColours);
    window.api.getSizes().then(setSizes);
    window.api.getDesigns().then(setDesigns);
  }, []);

  const handleSupplierChange = (e) => {
    setSupplierForm({ ...supplierForm, [e.target.name]: e.target.value });
  };

  const saveNewSupplier = async () => {
    if (!supplierForm.name?.trim()) return alert("Supplier Name is required");

    try {
      await window.api.saveVendor(supplierForm);
      const updatedVendors = await window.api.getVendors();
      setVendors(updatedVendors);

      const newVendor = updatedVendors.find(
        (v) => v.name.trim().toLowerCase() === supplierForm.name.trim().toLowerCase()
      );

      if (newVendor) {
        setPurchase((prev) => ({ ...prev, vendorId: newVendor.id }));
      }

      alert("✅ New Supplier saved and selected!");

      setSupplierForm({
        name: "",
        gstin: "",
        mobile: "",
        address: "",
        state: "",
        country: "",
        accountDetails: "",
        code: "",
      });

      setShowSupplierForm(false);
    } catch (err) {
      console.error("Error saving supplier:", err);
      alert("Failed to save supplier");
    }
  };

  const openMaster = (type: string) => {
    setMasterType(type.toLowerCase());
    setMasterMode("list");
    setMasterForm({ name: "", code: "" });
    setShowMasterPopup(true);
  };

  const handleMasterChange = (e) => {
    setMasterForm({ ...masterForm, [e.target.name]: e.target.value });
  };

  const getMasterList = () => {
    const type = masterType.toLowerCase();
    switch (type) {
      case "department": return departments;
      case "group": return groups;
      case "category": return categories;
      case "colour":
      case "color": return colours;
      case "size": return sizes;
      case "design": return designs;
      default: return [];
    }
  };

  const saveNewMaster = async () => {
    if (!masterForm.name?.trim()) {
      return alert(`${masterType} Name is required`);
    }

    let apiSave;
    let apiGet;
    let setter;
    let label = masterType;

    const type = masterType.toLowerCase();
    switch (type) {
      case "department":
        apiSave = window.api.saveDepartment;
        apiGet = window.api.getDepartments;
        setter = setDepartments;
        label = "Department";
        break;
      case "group":
        apiSave = window.api.saveGroup;
        apiGet = window.api.getGroups;
        setter = setGroups;
        label = "Group";
        break;
      case "category":
        apiSave = window.api.saveCategory;
        apiGet = window.api.getCategories;
        setter = setCategories;
        label = "Category";
        break;
      case "colour":
      case "color":
        apiSave = window.api.saveColour || window.api.saveColour;
        apiGet = window.api.getColours;
        setter = setColours;
        label = "Colour";
        break;
      case "size":
        apiSave = window.api.saveSize;
        apiGet = window.api.getSizes;
        setter = setSizes;
        label = "Size";
        break;
      case "design":
        apiSave = window.api.saveDesign;
        apiGet = window.api.getDesigns;
        setter = setDesigns;
        label = "Design";
        break;
      default:
        alert("Unknown master type");
        return;
    }

    try {
      await apiSave(masterForm.name.trim(), masterForm.code?.trim() || "");
      const updatedList = await apiGet();
      setter(updatedList);

      alert(`✅ New ${label} saved successfully!`);

      setMasterForm({ name: "", code: "" });
      setMasterMode("list");
    } catch (err) {
      console.error(`Error saving ${label}:`, err);
      alert(`Failed to save ${label}. Check console for details.`);
    }
  };

  const addLineItem = (newItem) => {
    const updatedItems = [...purchase.items, newItem];
    const subtotal = updatedItems.reduce((sum, i) => sum + (Number(i.purchasePrice) * Number(i.qty) || 0), 0);
    const gstAmount = updatedItems.reduce((sum, i) => sum + (Number(i.purchasePrice) * Number(i.qty) * (Number(i.gstRate) || 0) / 100 || 0), 0);

    setPurchase({
      ...purchase,
      items: updatedItems,
      subtotal,
      gstAmount,
      grandTotal: subtotal + gstAmount,
    });
  };

  const validatePurchase = () => {
    const newErrors = {
      supplier: !purchase.vendorId,
      invoiceNo: !purchase.invoiceNo.trim(),
      date: !purchase.date,
      items: purchase.items.length === 0,
    };
    setErrors(newErrors);

    return !Object.values(newErrors).some(Boolean);
  };

  const savePurchase = async () => {
    if (!validatePurchase()) {
      alert("Please fill all required fields");
      return;
    }

    const grnData = {
      ...purchase,
      status: "pending_grn",
      createdAt: new Date().toISOString(),
      items: purchase.items.map((item) => ({
        ...item,
        name: item.name || item.itemName,
        hsn: item.hsn || "DEFAULT",
        gstRate: Number(item.gstRate) || 5,
        receivedQty: Number(item.qty),
      })),
    };

    try {
      await window.api.saveGRN(grnData);
      alert("✅ Purchase saved as Pending GRN");

      setPurchase({
        vendorId: "",
        invoiceNo: "",
        date: new Date().toISOString().slice(0, 10),
        items: [],
        subtotal: 0,
        gstAmount: 0,
        grandTotal: 0,
      });
      setErrors({
        supplier: false,
        invoiceNo: false,
        date: false,
        items: false,
      });
    } catch (err) {
      console.error("GRN save error:", err);
      alert("Failed to save GRN – check console");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex flex-col flex-1">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-sky-800">Purchase & GRN</h1>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex rounded-full bg-white shadow-sm border border-gray-200 p-1">
            <button
              onClick={() => setTab("purchase-entry")}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all ${
                tab === "purchase-entry"
                  ? "bg-sky-600 text-white shadow"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              Purchase Entry
            </button>
            <button
              onClick={() => setTab("pending-grn")}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all ${
                tab === "pending-grn"
                  ? "bg-sky-600 text-white shadow"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              Pending GRN
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {tab === "purchase-entry" && (
            <div className="bg-white rounded-2xl shadow border border-gray-200 p-6 flex flex-col h-full">
              <h2 className="text-xl font-semibold text-gray-800 mb-5">New Purchase Entry</h2>

              {/* Supplier - Required */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Supplier <span className="text-red-500">*</span>
                </label>
                <div
                  onClick={() => {
                    setSupplierMode("list");
                    setShowSupplierForm(true);
                  }}
                  className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                    errors.supplier
                      ? "border-red-500 bg-red-50"
                      : "border-gray-300 hover:border-sky-500 bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-base font-medium ${
                      errors.supplier ? "text-red-600" : "text-gray-900"
                    }`}>
                      {vendors.find((v) => v.id === purchase.vendorId)?.name ||
                        "Click to select or add supplier"}
                    </span>
                    <span className="text-sky-600 text-sm font-medium">Change</span>
                  </div>
                </div>
                {errors.supplier && (
                  <p className="mt-1 text-sm text-red-600">Supplier is required</p>
                )}
              </div>

              {/* Invoice & Date - Required */}
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Invoice Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Enter invoice number"
                    value={purchase.invoiceNo}
                    onChange={(e) => setPurchase({ ...purchase, invoiceNo: e.target.value })}
                    className={`w-full p-4 border rounded-xl text-base transition-all focus:ring-2 focus:ring-sky-500 ${
                      errors.invoiceNo ? "border-red-500 bg-red-50" : "border-gray-300"
                    }`}
                  />
                  {errors.invoiceNo && (
                    <p className="mt-1 text-sm text-red-600">Invoice number is required</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={purchase.date}
                    onChange={(e) => setPurchase({ ...purchase, date: e.target.value })}
                    className={`w-full p-4 border rounded-xl text-base transition-all focus:ring-2 focus:ring-sky-500 ${
                      errors.date ? "border-red-500 bg-red-50" : "border-gray-300"
                    }`}
                  />
                  {errors.date && (
                    <p className="mt-1 text-sm text-red-600">Date is required</p>
                  )}
                </div>
              </div>

              {/* Add Item Button */}
              <button
                onClick={() => setShowLineModal(true)}
                className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl mb-6 transition-colors flex items-center justify-center gap-2 shadow-md"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Item to Purchase
              </button>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto mb-6 border border-gray-200 rounded-xl bg-gray-50">
                {purchase.items.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-gray-500 text-sm py-12">
                    No items added yet • Click "Add Item"
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {purchase.items.map((item, i) => (
                      <div key={i} className="flex justify-between items-center py-3 px-4 text-sm">
                        <div className="flex-1 pr-4 truncate">
                          <span className="font-medium text-gray-900">
                            {item.name || item.itemName || "Item"}
                          </span>
                          <span className="text-gray-500 ml-2">× {item.qty}</span>
                        </div>
                        <div className="font-medium whitespace-nowrap text-gray-800">
                          ₹{((Number(item.purchasePrice) || 0) * Number(item.qty || 0)).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Save Button */}
              <div className="sticky bottom-0 bg-white pt-4 border-t">
                <button
                  onClick={savePurchase}
                  disabled={purchase.items.length === 0 || errors.supplier || errors.invoiceNo || errors.date}
                  className={`w-full py-4 rounded-xl text-lg font-bold transition-all ${
                    purchase.items.length === 0 || errors.supplier || errors.invoiceNo || errors.date
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-sky-600 hover:bg-sky-700 text-white shadow-lg"
                  }`}
                >
                  Save as Pending GRN
                </button>
              </div>
            </div>
          )}

          {tab === "pending-grn" && <PendingGRN />}
        </div>
      </div>

      {/* Modals */}
      {showLineModal && (
        <AddPurchaseItemModal
          onSave={addLineItem}
          onClose={() => setShowLineModal(false)}
          products={products}
          departments={departments}
          groups={groups}
          categories={categories}
          colours={colours}
          sizes={sizes}
          designs={designs}
          openMaster={openMaster}
        />
      )}

      {showSupplierForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[70] p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl">
            <div className="flex justify-between mb-6">
              <h3 className="text-2xl font-bold">
                {supplierMode === "list" ? "Select Supplier" : "Add Supplier"}
              </h3>
              <button
                onClick={() => setShowSupplierForm(false)}
                className="text-4xl text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            {supplierMode === "list" && (
              <>
                <div className="space-y-3 max-h-[300px] overflow-y-auto mb-6">
                  {vendors.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">No suppliers yet</p>
                  ) : (
                    vendors.map((v) => (
                      <div
                        key={v.id}
                        onClick={() => {
                          setPurchase((prev) => ({ ...prev, vendorId: v.id }));
                          setShowSupplierForm(false);
                        }}
                        className="p-4 border rounded-xl cursor-pointer hover:bg-gray-50 flex justify-between items-center transition-colors"
                      >
                        <span className="font-medium">{v.name}</span>
                        <span className="text-sm text-gray-500">{v.mobile || "—"}</span>
                      </div>
                    ))
                  )}
                </div>

                <button
                  onClick={() => setSupplierMode("form")}
                  className="w-full py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors"
                >
                  + Add New Supplier
                </button>
              </>
            )}

            {supplierMode === "form" && (
              <>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm mb-1 font-medium">Supplier Name *</label>
                    <input
                      name="name"
                      value={supplierForm.name}
                      onChange={handleSupplierChange}
                      placeholder="Required"
                      className="w-full p-4 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                      autoFocus
                    />
                  </div>

                  <input
                    name="gstin"
                    value={supplierForm.gstin}
                    onChange={handleSupplierChange}
                    placeholder="GSTIN"
                    className="w-full p-4 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  />

                  <input
                    name="mobile"
                    value={supplierForm.mobile}
                    onChange={handleSupplierChange}
                    placeholder="Mobile Number"
                    className="w-full p-4 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  />

                  <input
                    name="state"
                    value={supplierForm.state}
                    onChange={handleSupplierChange}
                    placeholder="State"
                    className="w-full p-4 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  />

                  <input
                    name="country"
                    value={supplierForm.country}
                    onChange={handleSupplierChange}
                    placeholder="Country"
                    className="w-full p-4 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  />

                  <input
                    name="address"
                    value={supplierForm.address}
                    onChange={handleSupplierChange}
                    placeholder="Address"
                    className="w-full p-4 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  />

                  <input
                    name="code"
                    value={supplierForm.code}
                    onChange={handleSupplierChange}
                    placeholder="Supplier Code (optional)"
                    className="w-full p-4 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  />

                  <textarea
                    name="accountDetails"
                    value={supplierForm.accountDetails}
                    onChange={handleSupplierChange}
                    placeholder="Bank / Account Details (optional)"
                    className="w-full p-4 border rounded-xl h-28 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  />
                </div>

                <div className="flex gap-4 mt-8">
                  <button
                    onClick={() => setSupplierMode("list")}
                    className="flex-1 py-4 bg-gray-200 hover:bg-gray-300 rounded-xl font-medium transition-colors"
                  >
                    ← Back to List
                  </button>
                  <button
                    onClick={saveNewSupplier}
                    className="flex-1 py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors"
                  >
                    Save Supplier
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {showMasterPopup && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[80] p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl">
            <div className="flex justify-between mb-6">
              <h3 className="text-2xl font-bold capitalize">
                {masterMode === "list" ? `Manage ${masterType}` : `Add New ${masterType}`}
              </h3>
              <button
                onClick={() => setShowMasterPopup(false)}
                className="text-4xl text-gray-400 hover:text-gray-600 transition-colors"
              >
                ×
              </button>
            </div>

            {masterMode === "list" && (
              <>
                <div className="space-y-3 max-h-[300px] overflow-y-auto mb-6">
                  {getMasterList().length === 0 ? (
                    <p className="text-center text-gray-500 py-8">No {masterType}s yet</p>
                  ) : (
                    getMasterList().map((item, i) => (
                      <div
                        key={item.id || i}
                        className="p-4 border rounded-xl cursor-pointer hover:bg-gray-50 transition-colors flex justify-between items-center"
                        onClick={() => {
                          alert(`Selected: ${item.name} (you can now use this)`);
                          setShowMasterPopup(false);
                        }}
                      >
                        <span className="font-medium">{item.name}</span>
                        {item.code && <span className="text-sm text-gray-500">{item.code}</span>}
                      </div>
                    ))
                  )}
                </div>

                <button
                  onClick={() => setMasterMode("form")}
                  className="w-full py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors"
                >
                  + Add New {masterType}
                </button>
              </>
            )}

            {masterMode === "form" && (
              <>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      {masterType} Name *
                    </label>
                    <input
                      name="name"
                      value={masterForm.name}
                      onChange={handleMasterChange}
                      placeholder="Required"
                      className="w-full p-4 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Code (optional)</label>
                    <input
                      name="code"
                      value={masterForm.code}
                      onChange={handleMasterChange}
                      placeholder="e.g. DEPT-001"
                      className="w-full p-4 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                    />
                  </div>
                </div>

                <div className="flex gap-4 mt-8">
                  <button
                    onClick={() => setMasterMode("list")}
                    className="flex-1 py-4 bg-gray-200 hover:bg-gray-300 rounded-xl font-medium transition-colors"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={saveNewMaster}
                    className="flex-1 py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors"
                  >
                    Save
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}