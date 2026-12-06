import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Heart,
  MapPin,
  MessageCircle,
  Minus,
  PackageCheck,
  Plus,
  ShieldAlert,
  ShoppingCart,
  Star,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { getCategoryBySlug } from '../data/categories';
import { formatINR, getDiscountPercent } from '../utils/formatCurrency';
import { ProductImage } from '../components/ProductImage';
import { ProductCard } from '../components/ProductCard';
import { BrandLogo } from '../components/BrandLogo';
import type { ProductCondition } from '../types/marketplace';

const CONDITION_DESCRIPTIONS: Record<ProductCondition, string> = {
  'Like New': 'Minimal signs of use. Almost indistinguishable from brand-new.',
  Good: 'Fully functional with minor signs of normal student wear.',
  Fair: 'Functional with visible signs of usage, reflected in the lower price.',
  Refurbished: 'Restored and tested, with repair or replacement details disclosed below.',
};

const CONDITION_BADGE_COLORS: Record<ProductCondition, string> = {
  'Like New': 'bg-[#F5EFE6] text-[#3D281D] border-[#DFD4C5]',
  Good: 'bg-[#F2EBE0] text-[#4E3B30] border-[#DFD4C5]',
  Fair: 'bg-[#EFE7DC] text-[#5E4D42] border-[#D7CBB9]',
  Refurbished: 'bg-[#3D281D] text-[#FAF6F0] border-[#3D281D]',
};

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    products,
    addToCart,
    updateCartQty,
    getCartQuantity,
    toggleWishlist,
    isWishlisted,
    openChatForProduct,
    user,
  } = useMarketplace();

  const product = products.find((p) => p.id === id);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    setSelectedImageIdx(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (!product) {
    return (
      <div className="ck-empty-state">
        <h1 className="font-serif-editorial text-3xl font-bold text-[#3D281D]">
          Product Not Found
        </h1>
        <p className="text-sm text-[#7C6B5F]">
          This campus listing may have been sold or removed.
        </p>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold"
        >
          Browse Campus Finds
        </Link>
      </div>
    );
  }

  const category = getCategoryBySlug(product.categorySlug);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const wishlisted = isWishlisted(product.id);
  const cartQty = getCartQuantity(product.id);
  const outOfStock =
    product.stock <= 0 ||
    product.availability === 'Out of Stock' ||
    product.availability === 'Sold';

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug)
    .slice(0, 4);

  const handleBuyNow = () => {
    const added = addToCart(product.id);
    if (added) {
      navigate('/checkout');
    }
  };

  const fullStars = Math.floor(product.rating);
  const hasHalfStar = product.rating - fullStars >= 0.4;
  const isOwnListing = Boolean(user && user.id === product.seller.id);

  return (
    <div className="ck-page">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7C6B5F]">
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/" className="hover:text-[#3D281D]">
            Home
          </Link>
          <span>/</span>
          {category && (
            <>
              <Link to={`/category/${category.slug}`} className="hover:text-[#3D281D]">
                {category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-[#3D281D] font-medium truncate">{product.name}</span>
        </div>
        <BrandLogo size="sm" />
      </div>

      {/* Main Two-Column Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* LEFT SIDE – PRODUCT IMAGE GALLERY (3–4 distinct angles) */}
        <div className="lg:col-span-6 space-y-3.5">
          <div className="relative card-editorial rounded-2xl p-3">
            <div
              onClick={() => setZoomOpen(true)}
              className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#F2EBE0] cursor-zoom-in group"
            >
              <ProductImage
                src={product.images[selectedImageIdx] || product.images[0]}
                alt={`${product.name} — view ${selectedImageIdx + 1}`}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomOpen(true);
                }}
                aria-label="Enlarge product image"
                className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-white/90 backdrop-blur-xs border border-[#E6DDD0] text-xs font-medium text-[#3D281D] inline-flex items-center gap-1.5 shadow-xs hover:bg-white cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                Zoom
              </button>
            </div>
          </div>

          {/* Thumbnail Row */}
          <div className="grid grid-cols-4 gap-3">
            {product.images.slice(0, 4).map((imgUrl, idx) => (
              <button
                key={`${product.id}-thumb-${idx}`}
                type="button"
                onClick={() => setSelectedImageIdx(idx)}
                className={`rounded-xl overflow-hidden border-2 aspect-[4/3] bg-[#F2EBE0] transition-all cursor-pointer ${
                  selectedImageIdx === idx
                    ? 'border-[#3D281D] shadow-sm'
                    : 'border-[#E6DDD0] opacity-75 hover:opacity-100'
                }`}
              >
                <ProductImage
                  src={imgUrl}
                  alt={`${product.name} thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT SIDE – PRODUCT INFORMATION */}
        <div className="lg:col-span-6 space-y-5">
          {/* Top Badges */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider border ${
                CONDITION_BADGE_COLORS[product.condition]
              }`}
            >
              {product.condition}
            </span>

            {/* Real Inventory Stock Indicator */}
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold border ${
                outOfStock
                  ? 'bg-[#EFE7DC] text-[#6E5D52] border-[#D7CBB9]'
                  : 'bg-[#F5EFE6] text-[#3D281D] border-[#DFD4C5]'
              }`}
            >
              <PackageCheck className="w-3.5 h-3.5" />
              {outOfStock
                ? 'Out of Stock'
                : `${product.stock} ${product.stock === 1 ? 'Unit' : 'Units'} Available`}
            </span>

            {category && (
              <Link
                to={`/category/${category.slug}`}
                className="text-xs font-medium text-[#7C6B5F] hover:text-[#3D281D] underline underline-offset-2"
              >
                {category.name}
              </Link>
            )}
          </div>

          {/* Product Name */}
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#3D281D] leading-tight">
            {product.name}
          </h1>

          {/* Product Rating ONLY (No reviews or testimonials) */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5 text-[#D49B38]">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < fullStars || (i === fullStars && hasHalfStar)
                      ? 'fill-[#D49B38] text-[#D49B38]'
                      : 'text-[#D6CBBF]'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-bold text-[#3D281D]">{product.rating.toFixed(1)}</span>
            <span className="text-xs text-[#7C6B5F]">/ 5.0 Product Rating</span>
          </div>

          {/* Pricing & Discount */}
          <div className="flex flex-wrap items-baseline gap-3 pb-4 border-b border-[#E6DDD0]">
            <span className="text-3xl font-bold text-[#3D281D]">{formatINR(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <>
                <span className="text-base text-[#9A8A7E] line-through">
                  {formatINR(product.originalPrice)}
                </span>
                {discount && (
                  <span className="px-2 py-0.5 rounded bg-[#F5EFE6] border border-[#DFD4C5] text-xs font-bold text-[#3D281D]">
                    {discount}% OFF
                  </span>
                )}
              </>
            )}
          </div>

          {/* Product Description */}
          <div className="space-y-1.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#7C6B5F]">
              About This Find
            </h2>
            <p className="text-sm leading-relaxed text-[#4E3B30]">{product.description}</p>
          </div>

          {/* Purchase Actions */}
          <div className="card-editorial rounded-2xl p-4 sm:p-5 space-y-4">
            {cartQty > 0 && (
              <div className="bg-[#F5EFE6] border border-[#DFD4C5] rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-[#3D281D]">
                <span className="inline-flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  Added to Cart!
                </span>
                <Link to="/cart" className="font-bold underline">
                  View Cart
                </Link>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {cartQty > 0 ? (
                <div className="flex-1 min-w-[180px] h-11 px-3 rounded-xl bg-[#EFE7DC] border border-[#D7CBB9] text-[#3D281D] flex items-center justify-between">
                  <span className="text-xs font-bold inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    In Cart
                  </span>
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateCartQty(product.id, cartQty - 1)}
                      aria-label="Decrease cart quantity"
                      className="w-7 h-7 rounded-lg bg-[#FAF6F0] border border-[#DFD4C5] flex items-center justify-center hover:bg-white cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="min-w-[20px] text-center text-sm font-bold">{cartQty}</span>
                    <button
                      type="button"
                      disabled={cartQty >= product.stock}
                      onClick={() => updateCartQty(product.id, cartQty + 1)}
                      aria-label="Increase cart quantity"
                      className="w-7 h-7 rounded-lg bg-[#FAF6F0] border border-[#DFD4C5] flex items-center justify-center hover:bg-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => addToCart(product.id)}
                  className="flex-1 min-w-[160px] h-11 px-5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold hover:bg-[#2A1A12] disabled:bg-[#EAE2D6] disabled:text-[#9A8A7E] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ShoppingCart className="w-4 h-4" />
                  {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                </button>
              )}

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="flex-1 min-w-[140px] h-11 px-5 rounded-xl bg-[#F5EFE6] text-[#3D281D] border border-[#DFD4C5] text-sm font-semibold hover:bg-[#EAE0D2] disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                Buy Now
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E6DDD0] bg-[#FAF6F0] text-xs font-semibold text-[#3D281D] hover:bg-[#F2EBE0] cursor-pointer"
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    wishlisted ? 'fill-[#D96B70] text-[#D96B70]' : 'text-[#5E4D42]'
                  }`}
                />
                {wishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
              </button>

              <button
                type="button"
                disabled={isOwnListing}
                onClick={() => openChatForProduct(product)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E6DDD0] bg-[#FAF6F0] text-xs font-semibold text-[#3D281D] hover:bg-[#F2EBE0] disabled:opacity-50 cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                {isOwnListing ? 'Your Listing' : 'Talk with Seller'}
              </button>
            </div>

            {/* Pickup & Delivery Info */}
            <div className="pt-3 border-t border-[#EAE2D6] space-y-1.5 text-xs text-[#6E5D52]">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#3D281D] shrink-0" />
                <span>
                  <strong className="text-[#3D281D]">Campus Pickup:</strong>{' '}
                  {product.pickupOptions.join(' • ')} (Free)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-3.5 h-3.5 text-[#3D281D] shrink-0" />
                <span>
                  <strong className="text-[#3D281D]">Hostel / Local Delivery:</strong> ₹40 flat
                  (Free on orders above ₹1,500)
                </span>
              </div>
            </div>
          </div>

          {/* Seller Information Card */}
          <div className="bg-[#F5EFE6] border border-[#E6DDD0] rounded-2xl p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-[#3D281D] text-[#FAF6F0] font-serif-editorial font-bold text-lg flex items-center justify-center shrink-0">
                {product.seller.name.charAt(0)}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-sm font-bold text-[#3D281D]">Seller: {product.seller.name}</p>
                  {product.seller.studentVerified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EFE7DC] border border-[#DFD4C5] text-[10px] font-bold text-[#3D281D]">
                      <BadgeCheck className="w-3 h-3" /> Verified Student
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#3D281D] font-medium mt-0.5">
                  Course: {product.seller.degree}
                </p>
                <p className="text-xs text-[#6E5D52]">
                  College: {product.seller.college}
                </p>
                <p className="text-[11px] text-[#7C6B5F] mt-0.5">
                  Seller Rating: ★ {product.seller.rating.toFixed(1)} • Member since{' '}
                  {product.seller.memberSince}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isOwnListing}
              onClick={() => openChatForProduct(product)}
              className="px-3.5 py-1.5 rounded-lg bg-[#FDFBF7] border border-[#E2D7C7] text-xs font-semibold text-[#3D281D] hover:bg-[#F2EBE0] disabled:opacity-50 cursor-pointer shrink-0"
            >
              Chat
            </button>
          </div>
        </div>
      </div>

      {/* Condition Breakdown & Specifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 card-editorial rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
              Condition &amp; Inspection Notes
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider border ${
                CONDITION_BADGE_COLORS[product.condition]
              }`}
            >
              {product.condition}
            </span>
          </div>

          <p className="text-xs text-[#6E5D52] bg-[#F5EFE6] border border-[#E6DDD0] rounded-xl p-3">
            {CONDITION_DESCRIPTIONS[product.condition]}
          </p>

          <dl className="space-y-2.5 text-sm">
            {product.usageDuration && (
              <div className="flex justify-between gap-4 py-1.5 border-b border-[#EFE7DC]">
                <dt className="text-[#7C6B5F]">Usage Duration</dt>
                <dd className="font-medium text-[#3D281D] text-right">{product.usageDuration}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4 py-1.5 border-b border-[#EFE7DC]">
              <dt className="text-[#7C6B5F]">Visible Scratches / Defects</dt>
              <dd className="font-medium text-[#3D281D] text-right max-w-[320px]">
                {product.defects}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-1.5 border-b border-[#EFE7DC]">
              <dt className="text-[#7C6B5F]">Functional Status</dt>
              <dd className="font-medium text-[#3D281D] text-right max-w-[320px] inline-flex items-center justify-end gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#3D281D] shrink-0" />
                <span>{product.functionalStatus}</span>
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-1.5 border-b border-[#EFE7DC]">
              <dt className="text-[#7C6B5F]">Accessories Included</dt>
              <dd className="font-medium text-[#3D281D] text-right max-w-[320px]">
                {product.accessoriesIncluded}
              </dd>
            </div>
            {product.refurbishmentDetails && (
              <div className="bg-[#F5EFE6] border border-[#DFD4C5] rounded-xl p-3 text-xs text-[#3D281D] flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Refurbishment Disclosure: </span>
                  {product.refurbishmentDetails}
                </div>
              </div>
            )}
          </dl>
        </div>

        <div className="lg:col-span-6 card-editorial rounded-2xl p-6 space-y-4">
          <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
            Product Specifications
          </h2>
          <dl className="divide-y divide-[#EFE7DC] text-sm">
            {Object.entries(product.specifications).map(([key, val]) => (
              <div key={key} className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#7C6B5F]">{key}</dt>
                <dd className="font-medium text-[#3D281D] text-right">{val}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Related Campus Finds */}
      {relatedProducts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-editorial text-2xl font-bold text-[#3D281D]">
              More in {category?.name || 'Campus Finds'}
            </h2>
            <Link
              to={category ? `/category/${category.slug}` : '/explore'}
              className="text-xs font-semibold text-[#3D281D] underline underline-offset-4 inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3 h-3 rotate-180" />
              View Shelf
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Image Zoom Lightbox Modal */}
      {zoomOpen && (
        <div
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-[#FDFBF7] rounded-2xl p-3 border border-[#E6DDD0]"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close zoom"
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white border border-[#E6DDD0] flex items-center justify-center text-[#3D281D] shadow-sm cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#F2EBE0]">
              <ProductImage
                src={product.images[selectedImageIdx] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex items-center justify-center gap-2 mt-3">
              {product.images.slice(0, 4).map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`w-16 h-12 rounded-lg overflow-hidden border-2 cursor-pointer ${
                    selectedImageIdx === idx ? 'border-[#3D281D]' : 'border-[#E6DDD0] opacity-70'
                  }`}
                >
                  <ProductImage src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
