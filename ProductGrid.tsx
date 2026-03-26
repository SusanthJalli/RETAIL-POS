export default function ProductGrid({ products, search, onAddToCart }) {
  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode.includes(search));

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 p-4 overflow-y-auto">
      {filtered.map(p => (
        <div
          key={p.barcode}
          className={`p-4 rounded-xl shadow cursor-pointer transition ${p.stock <= 5 ? 'bg-red-100 border-red-400' : 'bg-white hover:bg-gray-50'}`}
          onClick={() => onAddToCart(p)}
        >
          <div className="aspect-square bg-gray-200 rounded mb-2 flex items-center justify-center">
            {p.image ? <img src={p.image} alt={p.name} className="max-h-full" /> : 'No Image'}
          </div>
          <p className="font-medium">{p.name}</p>
          <p className="text-sm text-gray-600">₹{Number(p.mrp || 0).toFixed(2)}</p>
          <p className="text-sm">Stock: {p.stock}</p>
          {p.stock === 0 && <p className="text-red-600 text-xs mt-1">Out of Stock</p>}
        </div>
      ))}
    </div>
  );
}