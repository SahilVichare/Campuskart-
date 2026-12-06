import React from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Check, Heart, Minus, Plus, ShoppingCart } from 'lucide-react';
import type { Product } from '../types/marketplace';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR } from '../utils/formatCurrency';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  variant?: 'espresso' | 'pastel';
}

const CONDITION_STYLES: Record<Product['condition'], string> = {
  'Like New': 'bg-[#FAF6F0]/95 text-[#3D281D] border-[#DFD4C5]',
  Good: 'bg-[#F5EFE6]/95 text-[#4E3B30] border-[#DFD4C5]',
  Fair: 'bg-[#EFE7DC]/95 text-[#5E4D42] border-[#D7CBB9]',
  Refurbished: 'bg-[#3D281D]/90 text-[#FAF6F0] border-[#3D281D]',
};

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  variant = 'espresso',
}) => {
  const { addToCart, updateCartQty, getCartQuantity, toggleWishlist, isWishlisted } =
    useMarketplace();
  const wishlisted = isWishlisted(product.id);
  const cartQty = getCartQuantity(product.id);
  const outOfStock =
    product.stock <= 0 ||
    product.availability === 'Out of Stock' ||
    product.availability === 'Sold';

  return (
    <div className="bg-[#FDFBF7] border border-[#E6DDD0] rounded-xl overflow-hidden flex flex-col transition-colors duration-150 hover:border-[#CBBCA8] h-full">
      {/* Image Container */}
      <Link to={`/product/${product.id}`} className="relative block group">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2EBE0]">
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />

          {/* Top-left condition badge */}
          <span
            className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${
              CONDITION_STYLES[product.condition]
            }`}
          >
            {product.condition}
          </span>

          {/* Top-right Wishlist Heart */}
          <button
            type="button"
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#FAF6F0]/90 border border-[#E6DDD0] flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                wishlisted ? 'fill-[#8B4343] text-[#8B4343]' : 'text-[#5E4D42]'
              }`}
            />
          </button>

          {outOfStock && (
            <div className="absolute inset-0 bg-[#3D281D]/55 flex items-center justify-center">
              <span className="px-3 py-1 rounded-full bg-[#FAF6F0] text-[#3D281D] text-xs font-bold uppercase tracking-wider">
                Out of Stock
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Card Body */}
      <div className="p-3.5 flex flex-col flex-1 justify-between gap-2.5">
        <div className="space-y-1">
          <Link to={`/product/${product.id}`} className="block group">
            <h3 className="font-serif-editorial text-[15.5px] font-semibold text-[#3D281D] leading-snug line-clamp-1 group-hover:underline decoration-[#C59B5F]">
              {product.name}
            </h3>
          </Link>

          {/* Seller Name directly below product title */}
          <p className="text-[12px] font-medium text-[#6E5D52] truncate flex items-center gap-1">
            <span className="truncate">{product.seller.name}</span>
            {product.seller.studentVerified && (
              <span title="Verified Student Seller" className="shrink-0 text-[#5E4D42]">
                <BadgeCheck className="w-3.5 h-3.5 inline" />
              </span>
            )}
          </p>

          {/* Selling Price */}
          <div className="flex items-baseline gap-1.5 pt-0.5">
            <span className="text-[15.5px] font-bold text-[#3D281D]">
              {formatINR(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[11.5px] text-[#9A8A7E] line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>
        </div>

        {/* Department + Action */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F2EBE0]">
          <p className="text-[11px] text-[#7C6B5F] truncate min-w-0">
            {product.seller.degree}
          </p>

          {cartQty > 0 ? (
            <div className="shrink-0 inline-flex items-center gap-1 bg-[#EFE7DC] border border-[#D7CBB9] rounded-lg px-1.5 py-1 text-[#3D281D]">
              <Check className="w-3 h-3 shrink-0" />
              <button
                type="button"
                onClick={() => updateCartQty(product.id, cartQty - 1)}
                aria-label="Decrease cart quantity"
                className="w-5 h-5 rounded flex items-center justify-center hover:bg-[#E5DACB] cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="min-w-[14px] text-center text-xs font-bold">{cartQty}</span>
              <button
                type="button"
                disabled={cartQty >= product.stock}
                onClick={() => updateCartQty(product.id, cartQty + 1)}
                aria-label="Increase cart quantity"
                className="w-5 h-5 rounded flex items-center justify-center hover:bg-[#E5DACB] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11.5px] font-semibold transition-colors ${
                outOfStock
                  ? 'bg-[#EAE2D6] text-[#9A8A7E] cursor-not-allowed'
                  : variant === 'espresso'
                  ? 'bg-[#3D281D] text-[#FAF6F0] hover:bg-[#2A1A12] cursor-pointer'
                  : 'bg-[#F5EFE6] text-[#3D281D] border border-[#DFD4C5] hover:bg-[#EAE0D2] cursor-pointer'
              }`}
            >
              <ShoppingCart className="w-3 h-3" />
              <span>{outOfStock ? 'Sold Out' : variant === 'espresso' ? 'Add' : 'Add to Cart'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
