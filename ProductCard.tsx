import { motion } from "framer-motion";
import { Product } from "../../types";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const displayPrice = Number(product?.mrp) || Number(product?.costprice) || 0;
  const stock = Number(product?.stock) || 0;

  if (!product || !product.name) {
    return (
      <div className="bg-white/60 rounded-2xl p-4 text-center text-red-600">
        Invalid Product
      </div>
    );
  }

  return (
    <motion.div
      onClick={() => onAddToCart(product)}
      whileHover={{ scale: 1.04, y: -6 }}
      whileTap={{ scale: 0.97 }}
      className="
        bg-white/60 backdrop-blur-xl border border-white/50
        rounded-2xl sm:rounded-3xl
        shadow-lg hover:shadow-2xl
        transition-all duration-300 cursor-pointer
        overflow-hidden flex flex-col
        h-full min-h-[280px] sm:min-h-[340px]
        w-full
      "
    >
      <div className="w-full aspect-[4/4.2] sm:aspect-[4/4] bg-gradient-to-br from-slate-50 to-slate-200 flex items-center justify-center text-slate-400 text-sm sm:text-base">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name ?? "Product"}
            className="w-full h-full object-cover"
          />
        ) : (
          <span>No Image</span>
        )}
      </div>

      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <h3 className="font-semibold text-base sm:text-lg text-gray-800 line-clamp-2 mb-1.5">
          {product.name ?? "Unnamed Product"}
        </h3>

        <div className="mt-auto">
          <p className="text-xl sm:text-2xl font-bold text-blue-700">
            ₹{displayPrice.toFixed(0)}
          </p>
          <p className="text-sm mt-1" style={{
            color: stock <= 5 ? "red" : "slategray",
            fontWeight: stock <= 5 ? "bold" : "normal"
          }}>
            Stock: {stock}
            {stock <= 5 && " (Low!)"}
          </p>
        </div>
      </div>
    </motion.div>
  );
}