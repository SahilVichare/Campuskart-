import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR } from '../utils/formatCurrency';
import { ProductImage } from '../components/ProductImage';

export const CartPage: React.FC = () => {
  const { cart, products, updateCartQty, removeFromCart, cartSubtotal } = useMarketplace();

  const cartItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(Boolean) as { productId: string; quantity: number; product: (typeof products)[0] }[];

  const deliveryCharge = cartSubtotal === 0 || cartSubtotal >= 1500 ? 0 : 40;
  const totalAmount = cartSubtotal + deliveryCharge;

  return (
    <div className="ck-page-compact">
      <div>
        <span className="inline-block px-2.5 py-0.5 rounded bg-[#F2EBE0] border border-[#DFD4C5] text-[10px] font-bold uppercase tracking-wider text-[#3D281D]">
          YOUR KART
        </span>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#3D281D] mt-1.5">
          Shopping Cart
        </h1>
      </div>

      {cartItems.length === 0 ? (
        <div className="card-editorial rounded-2xl p-12 text-center space-y-3">
          <ShoppingBag className="w-10 h-10 text-[#8C7A6E] mx-auto" />
          <h2 className="font-serif-editorial text-2xl font-bold text-[#3D281D]">
            Your Campus Kart is empty
          </h2>
          <p className="text-sm text-[#7C6B5F]">
            Explore cameras, textbooks, headphones, and dorm essentials listed by students.
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold"
          >
            Browse Campus Finds
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            {cartItems.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="card-editorial rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4"
              >
                <Link
                  to={`/product/${product.id}`}
                  className="w-28 h-22 rounded-xl overflow-hidden bg-[#F2EBE0] shrink-0"
                >
                  <ProductImage
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#F5EFE6] border border-[#E6DDD0] text-[10px] font-bold uppercase text-[#5E4D42]">
                      {product.condition}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#F2EBE0] border border-[#DFD4C5] text-[10px] font-semibold text-[#3D281D]">
                      {product.seller.degree}
                    </span>
                  </div>
                  <Link to={`/product/${product.id}`}>
                    <h3 className="font-serif-editorial text-lg font-semibold text-[#3D281D] hover:underline truncate">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-sm font-bold text-[#3D281D]">
                    {formatINR(product.price)}{' '}
                    <span className="text-xs font-normal text-[#7C6B5F]">
                      ({product.stock} available in stock)
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2.5 self-end sm:self-center">
                  <div className="inline-flex items-center border border-[#E2D7C7] rounded-lg bg-[#FAF6F0]">
                    <button
                      type="button"
                      onClick={() => updateCartQty(product.id, quantity - 1)}
                      aria-label="Decrease quantity"
                      className="w-8 h-8 flex items-center justify-center text-[#3D281D] hover:bg-[#EFE7DC] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-[#3D281D]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={quantity >= product.stock}
                      onClick={() => updateCartQty(product.id, quantity + 1)}
                      aria-label="Increase quantity"
                      className="w-8 h-8 flex items-center justify-center text-[#3D281D] hover:bg-[#EFE7DC] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                    aria-label="Remove item"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E6DDD0] text-xs font-semibold text-[#7C6B5F] hover:text-[#B93838] hover:bg-[#F5EFE6] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4 card-editorial rounded-2xl p-6 space-y-4 sticky top-24">
            <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
              Order Summary
            </h2>

            <div className="space-y-2.5 text-sm border-b border-[#EFE7DC] pb-4">
              <div className="flex justify-between text-[#6E5D52]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#3D281D]">{formatINR(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-[#6E5D52]">
                <span>Delivery Charges</span>
                <span className="font-semibold text-[#3D281D]">
                  {deliveryCharge === 0 ? 'Free' : formatINR(deliveryCharge)}
                </span>
              </div>
              <p className="text-[11px] text-[#7C6B5F]">
                Campus Pickup is always free. Hostel delivery is free on orders ₹1,500+.
              </p>
            </div>

            <div className="flex justify-between items-baseline">
              <span className="text-sm font-bold text-[#3D281D]">Total Amount</span>
              <span className="font-serif-editorial text-2xl font-bold text-[#3D281D]">
                {formatINR(totalAmount)}
              </span>
            </div>

            <Link
              to="/checkout"
              className="w-full py-3 px-5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold hover:bg-[#2A1A12] transition-colors inline-flex items-center justify-center gap-2"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
