import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const masters = [
  { key: "supplier", label: "Supplier Master" },
  { key: "department", label: "Department Master" },
  { key: "group", label: "Group Master" },
  { key: "category", label: "Category Master" },
  { key: "colour", label: "Colour Master" },
  { key: "size", label: "Size Master" },
  { key: "design", label: "Design Master" },
  { key: "item", label: "Item Master" },
];

export default function MastersManager({ onClose }) {
  const [selectedMaster, setSelectedMaster] = useState(null);
  const [form, setForm] = useState<any>({});
  const [dataList, setDataList] = useState([]);
  const [view, setView] = useState("list"); // list | form
  const [editId, setEditId] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 🔹 API Mapping
  const apiMap = {
    supplier: {
      get: "getVendors",
      save: "saveVendor",
      update: "updateVendor",
    },
    department: {
      get: "getDepartments",
      save: "saveDepartment",
      update: "updateDepartment",
    },
    group: {
      get: "getGroups",
      save: "saveGroup",
      update: "updateGroup",
    },
    category: {
      get: "getCategories",
      save: "saveCategory",
      update: "updateCategory",
    },
    colour: {
      get: "getColours",
      save: "saveColour",
      update: "updateColour",
    },
    size: {
      get: "getSizes",
      save: "saveSize",
      update: "updateSize",
    },
    design: {
      get: "getDesigns",
      save: "saveDesign",
      update: "updateDesign",
    },
    item: {
      get: "getItems",
      save: "saveItem",
      update: "updateItem",
    },
  };

  // 🔹 Load Data
  useEffect(() => {
    if (selectedMaster && view === "list") {
      loadData();
    }
  }, [selectedMaster, view]);

  const loadData = async () => {
    const api = apiMap[selectedMaster]?.get;
    if (!api) return;

    const res = await window.api[api]();
    setDataList(res || []);
  };

  // 🔹 Save / Update
  const saveData = async () => {
    if (!form.name) return alert("Name is required");

    const isEdit = !!editId;

    try {
      if (selectedMaster === "supplier") {
        if (isEdit) {
          await window.api.updateVendor({ ...form, id: editId });
        } else {
          await window.api.saveVendor(form);
        }
      } else {
        const api = isEdit
          ? apiMap[selectedMaster].update
          : apiMap[selectedMaster].save;

        await window.api[api]({
          id: editId,
          name: form.name,
          code: form.code || "",
        });
      }

      alert(isEdit ? "✅ Updated!" : "✅ Saved!");

      setForm({});
      setEditId(null);
      setView("list");
      loadData();
    } catch (err) {
      console.error(err);
      alert("❌ Error saving data");
    }
  };

  // ================= MAIN GRID =================
  if (!selectedMaster) {
    return (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[70]">
        <div className="bg-white rounded-3xl p-8 w-full max-w-6xl shadow-2xl">
          <div className="flex justify-between mb-8">
            <h2 className="text-3xl font-bold">Masters Management</h2>
            <button onClick={onClose} className="text-3xl">×</button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {masters.map((m) => (
              <div
                key={m.key}
                className="border p-6 rounded-2xl text-center hover:shadow-lg transition"
              >
                <p className="mb-4 font-medium">{m.label}</p>
                <button
                  onClick={() => {
                    setSelectedMaster(m.key);
                    setView("list");
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-xl"
                >
                  Manage
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ================= LIST VIEW =================
  if (view === "list") {
    return (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[70]">
        <div className="bg-white rounded-3xl p-6 w-full max-w-4xl shadow-2xl">
          <div className="flex justify-between mb-6">
            <h2 className="text-2xl font-bold capitalize">
              {selectedMaster} List
            </h2>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setForm({});
                  setEditId(null);
                  setView("form");
                }}
                className="bg-green-600 text-white px-4 py-2 rounded-xl"
              >
                + Add
              </button>

              <button onClick={() => setSelectedMaster(null)}>×</button>
            </div>
          </div>

          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {dataList.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  setForm(item);
                  setEditId(item.id);
                  setView("form");
                }}
                className="p-4 border rounded-xl cursor-pointer hover:bg-gray-50 flex justify-between"
              >
                <span>{item.name}</span>
                <span className="text-sm text-gray-400">
                  {item.code || ""}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ================= FORM =================
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[70]">
      <motion.div className="bg-white rounded-3xl p-8 w-full max-w-3xl shadow-2xl">
        <div className="flex justify-between mb-6">
          <h2 className="text-2xl font-bold">
            {editId ? "Edit" : "Add"} {selectedMaster}
          </h2>

          <button onClick={() => setView("list")}>← Back</button>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {/* NAME */}
          <Input label="Full Name *" name="name" form={form} onChange={handleChange} />

          {/* SUPPLIER FULL FORM */}
          {selectedMaster === "supplier" && (
            <>
              <Input label="GST Number" name="gstin" form={form} onChange={handleChange} />
              <Input label="State" name="state" form={form} onChange={handleChange} />
              <Input label="Country" name="country" form={form} onChange={handleChange} />
              <Input label="Mobile" name="mobile" form={form} onChange={handleChange} />

              <div className="md:col-span-2">
                <label className="block text-sm mb-1">Bank Details</label>
                <textarea
                  name="accountDetails"
                  value={form.accountDetails || ""}
                  onChange={handleChange}
                  className="w-full p-3 border rounded-xl h-24"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Address</label>
                <input
                  name="address"
                  value={form.address || ""}
                  onChange={handleChange}
                  className="w-full p-4 border rounded-2xl"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Supplier Code</label>
                <input
                  name="code"
                  value={form.code || ""}
                  onChange={handleChange}
                  className="w-full p-4 border rounded-2xl"
                />
              </div>
            </>
          )}

          {/* CODE */}
      
        </div>

        <button
          onClick={saveData}
          className="mt-6 w-full bg-blue-600 text-white py-3 rounded-xl"
        >
          {editId ? "Update" : "Save"}
        </button>
      </motion.div>
    </div>
  );
}

// 🔹 Reusable Input
function Input({ label, name, form, onChange }) {
  return (
    <div>
      <label className="block text-sm mb-1">{label}</label>
      <input
        name={name}
        value={form[name] || ""}
        onChange={onChange}
        className="w-full p-3 border rounded-xl"
      />
    </div>
  );
}