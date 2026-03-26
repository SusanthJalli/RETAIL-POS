import { useState } from "react";
import { motion } from "framer-motion";

export default function AddPurchaseItemModal({
  onSave,
  onClose,
  products = [],
  departments = [],
  groups = [],
  categories = [],
  colours = [],
  sizes = [],
  designs = [],
  openMaster,
}) {
  const [form, setForm] = useState({
    itemName: "",
    department: "",
    group: "",
    category: "",
    size: "",
    colour: "",
    design: "",
    qty: "",
    purchasePrice: "",
    mrp: "",
    gstRate: 5,
    hsn: "",
  });

  const [errors, setErrors] = useState({
    itemName: false,
    department: false,
    group: false,
    category: false,
    size: false,
    colour: false,
    design: false,
    qty: false,
    purchasePrice: false,
    mrp: false,
  });

  const [popupField, setPopupField] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const openPopup = (field) => {
    setPopupField(field);
    setSearchTerm("");
  };

  const closePopup = () => {
    setPopupField(null);
    setSearchTerm("");
  };

  const selectValue = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value.name || value }));
    setErrors((prev) => ({ ...prev, [field]: false }));
    closePopup();
  };

  const getMasterListForField = (field) => {
    switch (field) {
      case "department": return departments;
      case "group": return groups;
      case "category": return categories;
      case "colour": return colours;
      case "size": return sizes;
      case "design": return designs;
      default: return [];
    }
  };

  const filteredList = popupField
    ? getMasterListForField(popupField).filter((item) =>
        item.name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const validateForm = () => {
    const newErrors = {
      itemName: !form.itemName.trim(),
      department: !form.department,
      group: !form.group,
      category: !form.category,
      size: !form.size,
      colour: !form.colour,
      design: !form.design,
      qty: !form.qty || Number(form.qty) <= 0,
      purchasePrice: !form.purchasePrice || Number(form.purchasePrice) <= 0,
      mrp: !form.mrp || Number(form.mrp) <= 0,
    };
    setErrors(newErrors);
    return !Object.values(newErrors).some(Boolean);
  };

  const saveLineItem = () => {
    if (!validateForm()) {
      alert("Please fill all required fields correctly");
      return;
    }

    const item = {
      ...form,
      name: form.itemName.trim(),
      barcode: "MANUAL-" + Date.now(),
      total: Number(form.qty) * Number(form.purchasePrice) || 0,
    };

    onSave(item);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60]">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl p-8 w-full max-w-4xl shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <h2 className="text-3xl font-bold mb-8">Add Purchase Line Item</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div className="col-span-full">
            <label className="block text-sm font-medium mb-2">
              Item Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.itemName || ""}
              onChange={(e) => {
                setForm((p) => ({ ...p, itemName: e.target.value }));
                setErrors((prev) => ({ ...prev, itemName: false }));
              }}
              placeholder="Enter item name"
              className={`w-full p-5 border rounded-2xl text-lg ${
                errors.itemName ? "border-red-500 bg-red-50" : "border-gray-300"
              }`}
            />
          </div>

          {["department", "group", "category", "colour", "size", "design"].map((field) => (
            <div key={field}>
              <label className="block text-sm font-medium mb-2 capitalize">
                {field} <span className="text-red-500">*</span>
              </label>

              <div className="flex gap-3">
                <div
                  onClick={() => openPopup(field)}
                  className={`flex-1 p-5 border rounded-2xl cursor-pointer bg-gray-50 ${
                    errors[field] ? "border-red-500" : "border-gray-300"
                  }`}
                >
                  {form[field] || `Select or add ${field}`}
                </div>

                <button
                  type="button"
                  onClick={() => openMaster?.(field)}
                  className="px-6 py-4 bg-green-600 text-white rounded-2xl"
                >
                  + New
                </button>
              </div>
            </div>
          ))}

          <input
            type="number"
            value={form.qty || ""}
            onChange={(e) => setForm((p) => ({ ...p, qty: e.target.value }))}
            placeholder="Quantity"
            className="p-5 border rounded-2xl"
          />

          <input
            type="number"
            value={form.purchasePrice || ""}
            onChange={(e) => setForm((p) => ({ ...p, purchasePrice: e.target.value }))}
            placeholder="Purchase Price"
            className="p-5 border rounded-2xl"
          />

          <input
            type="number"
            value={form.mrp || ""}
            onChange={(e) => setForm((p) => ({ ...p, mrp: e.target.value }))}
            placeholder="MRP"
            className="p-5 border rounded-2xl"
          />
        </div>

        <div className="mt-8 flex gap-4">
          <button onClick={onClose} className="flex-1 py-5 bg-gray-200 rounded-2xl">
            Cancel
          </button>

          <button onClick={saveLineItem} className="flex-1 py-5 bg-green-600 text-white rounded-2xl">
            Add to Purchase
          </button>
        </div>
      </motion.div>

      {/* POPUP */}
      {popupField && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[9999]">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md">

            <h3 className="text-2xl font-bold capitalize mb-4">
              Select {popupField}
            </h3>

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Search ${popupField}`}
              className="w-full p-4 border rounded-2xl mb-4"
            />

            <div className="max-h-64 overflow-y-auto">
              {filteredList.map((item, i) => (
                <div
                  key={item.id || i}
                  onClick={() => selectValue(popupField, item)}
                  className="p-3 border-b cursor-pointer"
                >
                  {item.name}
                </div>
              ))}
            </div>

            <p className="mt-4 text-sm text-gray-500">
              {"Missing " + popupField + "? Use the + New button."}
            </p>

          </div>
        </div>
      )}
    </div>
  );
}