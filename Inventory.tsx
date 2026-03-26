import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import MastersManager from "../components/pos/MastersManager";

export default function Inventory() {
  const [products, setProducts] = useState([]);

  // Modals
  const [showMastersModal, setShowMastersModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditSearchModal, setShowEditSearchModal] = useState(false);
  const [showEditFormModal, setShowEditFormModal] = useState(false);

  const [editSearchTerm, setEditSearchTerm] = useState("");
  const [selectedProductForEdit, setSelectedProductForEdit] = useState(null);

  const [form, setForm] = useState({
    barcode: "", name: "", category: "", vendor: "", costprice: 0,
    mrp: 0, hsn: "", gstRate: 5, stock: 0, unit: "pcs", image: ""
  });

  useEffect(() => {
    if (window.api?.getProducts) {
      window.api.getProducts().then(setProducts);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: ["costprice", "mrp", "gstRate", "stock"].includes(name) ? Number(value) : value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setForm(prev => ({ ...prev, image: ev.target.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const openEditSearch = () => {
    setEditSearchTerm("");
    setShowEditSearchModal(true);
  };

  const selectProductForEdit = (product) => {
    setForm({ ...product });
    setSelectedProductForEdit(product);
    setShowEditSearchModal(false);
    setShowEditFormModal(true);
  };

  const saveNewProduct = async (e) => {
    e.preventDefault();
    const newProduct = { ...form };
    const updated = [...products, newProduct];
    await window.api.saveProducts(updated);
    setProducts(updated);
    setShowAddModal(false);
  };

  const saveEditedProduct = async (e) => {
    e.preventDefault();
    const updated = products.map(p => 
      p.barcode === selectedProductForEdit?.barcode ? { ...form } : p
    );
    await window.api.saveProducts(updated);
    setProducts(updated);
    setShowEditFormModal(false);
    setSelectedProductForEdit(null);
  };

  const filteredProducts = products.filter(p => 
    p.barcode.toLowerCase().includes(editSearchTerm.toLowerCase()) ||
    p.name.toLowerCase().includes(editSearchTerm.toLowerCase())
  );

  return (
    <div className="flex h-full bg-gray-50">
      {/* LEFT SIDEBAR */}
      <div className="w-72 bg-white border-r p-6 flex flex-col">
        <h1 className="text-3xl font-bold text-sky-700 mb-10">Inventory</h1>

        <button 
          onClick={() => setShowMastersModal(true)} 
          className="w-full py-5 bg-purple-600 text-white rounded-3xl font-medium mb-4"
        >
          📋 Masters
        </button>
        <button onClick={() => setShowAddModal(true)} className="w-full py-5 bg-green-600 text-white rounded-3xl font-medium mb-3">➕ Add Product</button>
        <button onClick={openEditSearch} className="w-full py-5 bg-amber-600 text-white rounded-3xl font-medium">✏️ Edit Product</button>
      </div>

      {/* MAIN AREA - Clean Product Grid */}
      <div className="flex-1 p-10 overflow-auto">
        <h2 className="text-4xl font-semibold mb-8">All Products ({products.length})</h2>

        <div className="grid grid-cols-5 gap-6">
          {products.map(p => (
            <div key={p.barcode} className="bg-white rounded-3xl shadow hover:shadow-xl transition cursor-pointer" 
                 onClick={() => { setSelectedProductForEdit(p); setShowEditFormModal(true); }}>
              <div className="h-40 bg-gradient-to-br from-gray-100 to-white flex items-center justify-center">
                {p.image ? <img src={p.image} className="h-full object-cover" /> : <span className="text-6xl opacity-20">📦</span>}
              </div>
              <div className="p-5">
                <div className="font-semibold text-lg">{p.name}</div>
                <div className="text-xs text-gray-500">{p.barcode}</div>
                <div className="mt-4 flex justify-between">
                  <div className="text-2xl font-bold text-sky-700">₹{Number(p.mrp).toFixed(0)}</div>
                  <div className={`font-medium ${p.stock <= 5 ? 'text-red-600' : 'text-emerald-600'}`}>Stock: {p.stock}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MASTERS MODAL - This is the only correct way */}
      {showMastersModal && <MastersManager onClose={() => setShowMastersModal(false)} />}

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60]">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white rounded-3xl p-8 w-full max-w-2xl relative">
            <button onClick={() => setShowAddModal(false)} className="absolute top-6 right-6 text-4xl text-gray-400 hover:text-black">×</button>
            <h2 className="text-3xl font-bold mb-8">Add New Product</h2>
            <form onSubmit={saveNewProduct} className="grid grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium block mb-2">Barcode</label>
                <input type="text" name="barcode" value={form.barcode} readOnly className="w-full p-5 border rounded-2xl bg-gray-100" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Item Name</label>
                <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Enter Item Name" className="w-full p-5 border rounded-2xl" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Category</label>
                <input type="text" name="category" value={form.category} onChange={handleChange} placeholder="Enter Category" className="w-full p-5 border rounded-2xl" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Vendor</label>
                <input type="text" name="vendor" value={form.vendor} onChange={handleChange} placeholder="Enter Vendor" className="w-full p-5 border rounded-2xl" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">MRP</label>
                <input type="number" name="mrp" value={form.mrp} onChange={handleChange} placeholder="Enter MRP" className="w-full p-5 border rounded-2xl" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Cost Price</label>
                <input type="number" name="costprice" value={form.costprice} onChange={handleChange} placeholder="Enter Cost Price" className="w-full p-5 border rounded-2xl" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">HSN Code</label>
                <input type="text" name="hsn" value={form.hsn} onChange={handleChange} placeholder="Enter HSN" className="w-full p-5 border rounded-2xl" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">GST %</label>
                <input type="number" name="gstRate" value={form.gstRate} onChange={handleChange} placeholder="GST %" className="w-full p-5 border rounded-2xl" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Stock</label>
                <input type="number" name="stock" value={form.stock} onChange={handleChange} placeholder="Current Stock" className="w-full p-5 border rounded-2xl" />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium block mb-2">Product Image</label>
                <input type="file" accept="image/*" onChange={handleImageChange} className="w-full" />
                {form.image && <img src={form.image} className="mt-4 h-32 object-contain border rounded-2xl" />}
              </div>
              <button type="submit" className="col-span-2 py-5 bg-green-600 text-white rounded-3xl text-xl">Add Product</button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Edit Search Modal */}
      {showEditSearchModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60]">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white rounded-3xl p-8 w-full max-w-lg relative">
            <button onClick={() => setShowEditSearchModal(false)} className="absolute top-6 right-6 text-4xl text-gray-400 hover:text-black">×</button>
            <h2 className="text-2xl font-bold mb-6">Search Product to Edit</h2>
            <input type="text" value={editSearchTerm} onChange={(e) => setEditSearchTerm(e.target.value)} placeholder="Type barcode or product name..." className="w-full p-5 border rounded-2xl mb-6" autoFocus />
            <div className="max-h-96 overflow-y-auto border rounded-2xl">
              {filteredProducts.map(p => (
                <div key={p.barcode} onClick={() => selectProductForEdit(p)} className="p-5 border-b hover:bg-gray-50 cursor-pointer flex justify-between">
                  <span className="font-medium">{p.name}</span>
                  <span className="text-gray-500">{p.barcode}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* Edit Form Modal */}
      {showEditFormModal && selectedProductForEdit && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60]">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white rounded-3xl p-8 w-full max-w-2xl relative">
            <button onClick={() => setShowEditFormModal(false)} className="absolute top-6 right-6 text-4xl text-gray-400 hover:text-black">×</button>
            <h2 className="text-3xl font-bold mb-8">Edit Product</h2>
            <form onSubmit={saveEditedProduct} className="grid grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium block mb-2">Barcode</label>
                <input type="text" name="barcode" value={form.barcode} readOnly className="w-full p-5 border rounded-2xl bg-gray-100" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Item Name</label>
                <input type="text" name="name" value={form.name} onChange={handleChange} className="w-full p-5 border rounded-2xl" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Category</label>
                <input type="text" name="category" value={form.category} onChange={handleChange} className="w-full p-5 border rounded-2xl" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Vendor</label>
                <input type="text" name="vendor" value={form.vendor} onChange={handleChange} className="w-full p-5 border rounded-2xl" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">MRP</label>
                <input type="number" name="mrp" value={form.mrp} onChange={handleChange} className="w-full p-5 border rounded-2xl" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Cost Price</label>
                <input type="number" name="costprice" value={form.costprice} onChange={handleChange} className="w-full p-5 border rounded-2xl" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">HSN Code</label>
                <input type="text" name="hsn" value={form.hsn} onChange={handleChange} className="w-full p-5 border rounded-2xl" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">GST %</label>
                <input type="number" name="gstRate" value={form.gstRate} onChange={handleChange} className="w-full p-5 border rounded-2xl" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Stock</label>
                <input type="number" name="stock" value={form.stock} onChange={handleChange} className="w-full p-5 border rounded-2xl" />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium block mb-2">Product Image</label>
                <input type="file" accept="image/*" onChange={handleImageChange} className="w-full" />
                {form.image && <img src={form.image} className="mt-4 h-32 object-contain border rounded-2xl" />}
              </div>
              <button type="submit" className="col-span-2 py-5 bg-green-600 text-white rounded-3xl text-xl font-medium">Save Changes</button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}