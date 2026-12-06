import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR } from '../utils/formatCurrency';
import { ProductImage } from '../components/ProductImage';

export const WishlistPage: React.FC = () => {
  const { products, wishlist, toggleWishlist, addToCart } = useMarketplace();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  const handleMoveToCart = (id: string) => {
    const added = addToCart(id);
    if (added) {
      toggleWishlist(id);
    }
  };

  return (
    <div className="ck-page-compact">
      <div className="bg-[#F3ECE1] border border-[#DFD4C5] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded bg-white/80 text-[10px] font-bold uppercase tracking-wider text-[#3D281D]">
            SAVED FINDS
          </span>
          <h1 className="font-serif-editorial text-3xl font-bold text-[#3D281D] mt-1.5">
            Your Campus Wishlist
          </h1>
          <p className="text-sm text-[#5E4D42]">
            Keep track of vintage gear, textbooks, and dorm finds before another student grabs
            them.
          </p>
        </div>
        <span className="px-4 py-2 rounded-xl bg-white/80 border border-[#DFD4C5] text-sm font-bold text-[#3D281D] self-start sm:self-auto">
          {savedProducts.length} {savedProducts.length === 1 ? 'Item' : 'Items'}
        </span>
      </div>

      {savedProducts.length === 0 ? (
        <div className="card-editorial rounded-2xl p-12 text-center space-y-3">
          <Heart className="w-10 h-10 text-[#D97A7E] mx-auto" />
          <h2 className="font-serif-editorial text-2xl font-bold text-[#3D281D]">
            Your wishlist is empty
          </h2>
          <p className="text-sm text-[#7C6B5F]">
            Tap the heart icon on any product card to save it here.
          </p>
          <Link
            to="/explore"
            className="inline-block mt-2 px-5 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold"
          >
            Explore Campus Finds
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {savedProducts.map((product) => (
            <div key={product.id} className="card-editorial rounded-2xl overflow-hidden flex flex-col">
              <Link to={`/product/${product.id}`} className="p-2.5 pb-0 block">
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F2EBE0]">
                  <ProductImage
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </Link>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C6B5F]">
                    {product.condition}
                  </span>
                  <Link to={`/product/${product.id}`}>
                    <h3 className="font-serif-editorial text-base font-semibold text-[#3D281D] hover:underline">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-sm font-bold text-[#3D281D] mt-1">
                    {formatINR(product.price)}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[#EFE7DC]">
                  <button
                    type="button"
                    onClick={() => handleMoveToCart(product.id)}
                    className="flex-1 py-2 px-3 rounded-lg bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#2A1A12] cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    Move to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label="Remove from wishlist"
                    className="p-2 rounded-lg border border-[#E6DDD0] text-[#7C6B5F] hover:text-[#B93838] hover:bg-[#F5EFE6] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
