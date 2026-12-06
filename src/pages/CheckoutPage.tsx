import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, CreditCard, MapPin, Smartphone, Truck } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { usePersistentForm } from '../hooks/usePersistentForm';
import { CAMPUS_PICKUP_ZONES } from '../data/pickupZones';
import { CAMPUS_COLLEGE } from '../data/colleges';
import { formatINR } from '../utils/formatCurrency';

export const CheckoutPage: React.FC = () => {
  const { cart, products, cartSubtotal, placeOrder, user, showToast } = useMarketplace();
  const navigate = useNavigate();
  const [placingOrder, setPlacingOrder] = useState(false);

  const cartItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(Boolean) as { productId: string; quantity: number; product: (typeof products)[0] }[];

  const {
    values: form,
    setField,
    clearDraft,
    restoredFromDraft,
  } = usePersistentForm(
    'checkout',
    {
      deliveryMethod: 'campus-pickup' as 'campus-pickup' | 'hostel-delivery',
      pickupSpot: CAMPUS_PICKUP_ZONES[0],
      fullName: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      college: CAMPUS_COLLEGE,
      line1: user?.savedAddresses[0]?.line1 || '',
      city: user?.savedAddresses[0]?.city || '',
      pincode: user?.savedAddresses[0]?.pincode || '',
      paymentMethod: 'upi-demo' as 'upi-demo' | 'card-demo' | 'cash-on-pickup',
    },
    user?.id
  );

  const deliveryCharge =
    form.deliveryMethod === 'campus-pickup' || cartSubtotal >= 1500 ? 0 : 40;
  const totalAmount = cartSubtotal + deliveryCharge;

  if (cartItems.length === 0) {
    return (
      <div className="ck-empty-state">
        <h1 className="font-serif-editorial text-3xl font-bold text-[#3D281D]">
          No items in your Kart
        </h1>
        <p className="text-sm text-[#7C6B5F]">Add products to your cart before checking out.</p>
        <Link
          to="/explore"
          className="inline-block px-5 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold"
        >
          Browse Campus Finds
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPlacingOrder(true);
    try {
      const order = await placeOrder({
        items: cartItems.map(({ product, quantity }) => ({
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity,
          image: product.images[0],
          condition: product.condition,
          sellerLocation: product.seller.campusLocation,
        })),
        subtotal: cartSubtotal,
        deliveryCharge,
        total: totalAmount,
        deliveryMethod: form.deliveryMethod,
        pickupSpot: form.deliveryMethod === 'campus-pickup' ? form.pickupSpot : undefined,
        address: {
          fullName: form.fullName,
          phone: form.phone,
          email: form.email,
          college: CAMPUS_COLLEGE,
          line1: form.deliveryMethod === 'campus-pickup' ? form.pickupSpot : form.line1,
          city: form.deliveryMethod === 'campus-pickup' ? 'Campus Pickup' : form.city,
          pincode: form.deliveryMethod === 'campus-pickup' ? '000000' : form.pincode,
        },
        paymentMethod: form.paymentMethod,
      });
      clearDraft();
      navigate(`/order-confirmation/${order.id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to place order. Please try again.');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="ck-page-compact">
      <div>
        <span className="inline-block px-2.5 py-0.5 rounded bg-[#F2EBE0] border border-[#DFD4C5] text-[10px] font-bold uppercase tracking-wider text-[#3D281D]">
          CHECKOUT
        </span>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#3D281D] mt-1.5">
          Complete Your Campus Order
        </h1>
      </div>

      {/* Clear Demo Banner */}
      <div className="bg-[#F5EFE6] border border-[#DFD4C5] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#3D281D]">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          <strong>Demonstration Checkout Flow:</strong> No live payment gateway is connected.
          Placing an order creates a local demonstration order so you can test confirmation and
          order tracking.
        </span>
      </div>

      {restoredFromDraft && (form.fullName || form.email || form.line1) && (
        <div className="bg-[#EFE7DC] border border-[#DFD4C5] rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-[#3D281D]">
          <span>Your previous checkout details have been restored.</span>
          <button
            type="button"
            onClick={clearDraft}
            className="font-bold underline cursor-pointer shrink-0"
          >
            Discard
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Customer Information */}
          <div className="card-editorial rounded-2xl p-6 space-y-4">
            <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
              1. Student Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                  Full Name *
                </label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                  College Email *
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  placeholder="aarav@atharvauniversity.edu.in"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                  Phone Number *
                </label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                  College / Campus
                </label>
                <input
                  readOnly
                  value={CAMPUS_COLLEGE}
                  className="w-full h-10 px-3 rounded-lg bg-[#F5EFE6] border border-[#E2D7C7] text-sm text-[#5E4D42] cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Delivery or Campus Pickup */}
          <div className="card-editorial rounded-2xl p-6 space-y-4">
            <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
              2. Pickup or Delivery
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setField('deliveryMethod', 'campus-pickup')}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  form.deliveryMethod === 'campus-pickup'
                    ? 'bg-[#EFE7DC] border-[#CBBCA8]'
                    : 'bg-[#FAF6F0] border-[#E6DDD0]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <MapPin className="w-4 h-4 text-[#3D281D]" />
                  <span className="text-xs font-bold text-[#3D281D]">FREE</span>
                </div>
                <p className="text-sm font-bold text-[#3D281D] mt-2">Campus Pickup</p>
                <p className="text-xs text-[#6E5D52] mt-0.5">
                  Meet seller at a verified campus safe zone.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setField('deliveryMethod', 'hostel-delivery')}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  form.deliveryMethod === 'hostel-delivery'
                    ? 'bg-[#F2EBE0] border-[#CBBCA8]'
                    : 'bg-[#FAF6F0] border-[#E6DDD0]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Truck className="w-4 h-4 text-[#3D281D]" />
                  <span className="text-xs font-bold text-[#3D281D]">
                    {cartSubtotal >= 1500 ? 'FREE' : '₹40'}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#3D281D] mt-2">Hostel / Local Delivery</p>
                <p className="text-xs text-[#6E5D52] mt-0.5">
                  Delivered to your dorm or nearby PG.
                </p>
              </button>
            </div>

            {form.deliveryMethod === 'campus-pickup' ? (
              <div>
                <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                  Select Campus Pickup Zone
                </label>
                <select
                  value={form.pickupSpot}
                  onChange={(e) => setField('pickupSpot', e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
                >
                  {CAMPUS_PICKUP_ZONES.map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                    Hostel / Street Address *
                  </label>
                  <input
                    required
                    value={form.line1}
                    onChange={(e) => setField('line1', e.target.value)}
                    placeholder="Room 204, Student Residence"
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5E4D42] mb-1">City *</label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => setField('city', e.target.value)}
                    placeholder="Mumbai"
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                    PIN Code *
                  </label>
                  <input
                    required
                    value={form.pincode}
                    onChange={(e) => setField('pincode', e.target.value)}
                    placeholder="400095"
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="card-editorial rounded-2xl p-6 space-y-4">
            <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
              3. Payment Method (Demo)
            </h2>
            <div className="space-y-2.5">
              {[
                {
                  id: 'upi-demo',
                  label: 'UPI (GPay / PhonePe / Paytm) — Demo',
                  icon: <Smartphone className="w-4 h-4" />,
                },
                {
                  id: 'card-demo',
                  label: 'Debit / Credit Card — Demo',
                  icon: <CreditCard className="w-4 h-4" />,
                },
                {
                  id: 'cash-on-pickup',
                  label: 'Pay on Campus Pickup (Cash / Direct UPI)',
                  icon: <CheckCircle2 className="w-4 h-4" />,
                },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer ${
                    form.paymentMethod === opt.id
                      ? 'bg-[#F2EBE0]/60 border-[#3D281D]'
                      : 'bg-[#FAF6F0] border-[#E6DDD0]'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={form.paymentMethod === opt.id}
                    onChange={() =>
                      setField('paymentMethod', opt.id as typeof form.paymentMethod)
                    }
                  />
                  {opt.icon}
                  <span className="text-sm font-medium text-[#3D281D]">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-4 card-editorial rounded-2xl p-6 space-y-4 sticky top-24">
          <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">Order Summary</h2>
          <div className="space-y-3 border-b border-[#EFE7DC] pb-4">
            {cartItems.map(({ product, quantity }) => (
              <div key={product.id} className="flex justify-between gap-3 text-xs">
                <span className="text-[#5E4D42]">
                  {product.name} × {quantity}
                </span>
                <span className="font-semibold text-[#3D281D] shrink-0">
                  {formatINR(product.price * quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm border-b border-[#EFE7DC] pb-4">
            <div className="flex justify-between text-[#6E5D52]">
              <span>Subtotal</span>
              <span>{formatINR(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between text-[#6E5D52]">
              <span>Delivery</span>
              <span>{deliveryCharge === 0 ? 'Free' : formatINR(deliveryCharge)}</span>
            </div>
          </div>

          <div className="flex justify-between items-baseline">
            <span className="text-sm font-bold text-[#3D281D]">Total</span>
            <span className="font-serif-editorial text-2xl font-bold text-[#3D281D]">
              {formatINR(totalAmount)}
            </span>
          </div>

          <button
            type="submit"
            disabled={placingOrder}
            className="w-full py-3.5 px-5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold hover:bg-[#2A1A12] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {placingOrder ? 'Placing Order...' : `Place Order (${formatINR(totalAmount)})`}
          </button>
        </div>
      </form>
    </div>
  );
};
