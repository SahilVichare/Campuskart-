import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, MapPin, Package } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR } from '../utils/formatCurrency';
import { ProductImage } from '../components/ProductImage';
import type { Order } from '../types/marketplace';

export const OrderConfirmationPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { getOrderById, fetchOrderById } = useMarketplace();
  const cachedOrder = getOrderById(orderId || '');
  const [fetchedOrder, setFetchedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!cachedOrder && orderId) {
      fetchOrderById(orderId).then(setFetchedOrder);
    }
  }, [cachedOrder, orderId, fetchOrderById]);

  const order = cachedOrder || fetchedOrder;

  if (!order) {
    return (
      <div className="ck-empty-state">
        <h1 className="font-serif-editorial text-3xl font-bold text-[#3D281D]">
          Order Not Found
        </h1>
        <Link
          to="/explore"
          className="inline-block px-5 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold"
        >
          Back to Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="ck-page-compact">
      <div className="bg-[#EFE7DC] border border-[#DFD4C5] rounded-2xl p-6 sm:p-8 text-center space-y-3">
        <CheckCircle2 className="w-12 h-12 text-[#3D281D] mx-auto" />
        <span className="inline-block px-2.5 py-0.5 rounded bg-white/80 text-[10px] font-bold uppercase tracking-wider text-[#3D281D]">
          ORDER CONFIRMED (DEMO)
        </span>
        <h1 className="font-serif-editorial text-3xl font-bold text-[#3D281D]">
          Thank you! Your Campus Find is Reserved.
        </h1>
        <p className="text-sm text-[#3D281D]">
          Order Number: <strong className="font-mono">{order.id}</strong> • Status:{' '}
          <strong>{order.status}</strong>
        </p>
        <p className="text-xs text-[#3C5C3D]">{order.paymentDemoNote}</p>
      </div>

      <div className="card-editorial rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFE7DC] pb-4">
          <div className="flex items-center gap-2 text-sm text-[#3D281D]">
            <MapPin className="w-4 h-4" />
            <span>
              {order.deliveryMethod === 'campus-pickup'
                ? `Campus Pickup at ${order.pickupSpot}`
                : `Delivery to ${order.address?.line1}, ${order.address?.city} - ${order.address?.pincode}`}
            </span>
          </div>
          <span className="font-serif-editorial text-xl font-bold text-[#3D281D]">
            Total: {formatINR(order.total)}
          </span>
        </div>

        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.productId} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-12 rounded-lg overflow-hidden bg-[#F2EBE0]">
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#3D281D]">{item.name}</p>
                  <p className="text-xs text-[#7C6B5F]">
                    Qty: {item.quantity} • {item.condition}
                  </p>
                </div>
              </div>
              <span className="text-sm font-bold text-[#3D281D]">
                {formatINR(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[#EFE7DC] flex flex-wrap gap-3">
          <Link
            to={`/track-order/${order.id}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold"
          >
            <Package className="w-4 h-4" />
            Track Order Progress
          </Link>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E2D7C7] bg-[#FAF6F0] text-sm font-semibold text-[#3D281D]"
          >
            Continue Browsing
          </Link>
        </div>
      </div>
    </div>
  );
};
