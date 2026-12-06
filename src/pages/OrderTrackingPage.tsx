import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Clock, PackageCheck, Search, Truck } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import type { Order, OrderStatus } from '../types/marketplace';
import { formatINR } from '../utils/formatCurrency';

const STEPS: { status: OrderStatus; label: string; desc: string; icon: React.ReactNode }[] = [
  {
    status: 'Order Placed',
    label: 'Order Placed',
    desc: 'We received your reservation and notified the student seller.',
    icon: <Clock className="w-4 h-4" />,
  },
  {
    status: 'Confirmed',
    label: 'Confirmed',
    desc: 'Seller confirmed availability and prepared the item.',
    icon: <CheckCircle2 className="w-4 h-4" />,
  },
  {
    status: 'Ready for Pickup / Shipped',
    label: 'Ready for Pickup / Shipped',
    desc: 'Item is ready at your selected campus quad spot or out for hostel delivery.',
    icon: <Truck className="w-4 h-4" />,
  },
  {
    status: 'Delivered',
    label: 'Delivered',
    desc: 'Handover completed. Enjoy your campus find!',
    icon: <PackageCheck className="w-4 h-4" />,
  },
];

export const OrderTrackingPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { orders, sellerOrders, user, fetchOrderById, advanceOrderStatus, showToast } =
    useMarketplace();
  const [lookupId, setLookupId] = useState(orderId || orders[0]?.id || '');
  const [fetchedOrder, setFetchedOrder] = useState<Order | null>(null);

  const allKnownOrders = [...orders, ...sellerOrders];
  const matchedOrder = allKnownOrders.find(
    (o) => o.id.toLowerCase() === lookupId.trim().toLowerCase()
  );

  useEffect(() => {
    if (!lookupId && orders[0]?.id) {
      setLookupId(orders[0].id);
    }
  }, [orders, lookupId]);

  useEffect(() => {
    const trimmed = lookupId.trim();
    if (!matchedOrder && trimmed.startsWith('CK-')) {
      fetchOrderById(trimmed).then(setFetchedOrder);
    } else {
      setFetchedOrder(null);
    }
  }, [lookupId, matchedOrder, fetchOrderById]);

  const activeOrder = matchedOrder || fetchedOrder;
  const canAdvanceStatus = Boolean(
    activeOrder &&
      activeOrder.status !== 'Delivered' &&
      user &&
      (user.role === 'admin' ||
        sellerOrders.some((so) => so.id === activeOrder.id))
  );
  const currentIdx = activeOrder
    ? STEPS.findIndex((s) => s.status === activeOrder.status)
    : -1;

  return (
    <div className="ck-page-compact">
      <div className="bg-[#F5EFE6] border border-[#E6DDD0] rounded-2xl p-6 space-y-4">
        <span className="inline-block px-2.5 py-0.5 rounded bg-[#F2EBE0] border border-[#DFD4C5] text-[10px] font-bold uppercase tracking-wider text-[#3D281D]">
          ORDER TRACKER
        </span>
        <h1 className="font-serif-editorial text-3xl font-bold text-[#3D281D]">
          Track Your Campus Order
        </h1>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8C7A6E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Enter Order ID (e.g. CK-2026-4812)"
              className="w-full h-10 pl-10 pr-3 rounded-xl bg-[#FDFBF7] border border-[#E2D7C7] text-sm"
            />
          </div>
          {orders.length > 0 && (
            <select
              value={activeOrder?.id || ''}
              onChange={(e) => setLookupId(e.target.value)}
              className="h-10 px-3 rounded-xl bg-[#FDFBF7] border border-[#E2D7C7] text-xs font-medium"
            >
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id} ({formatINR(o.total)})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {activeOrder ? (
        <div className="card-editorial rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFE7DC] pb-4">
            <div>
              <p className="text-xs text-[#7C6B5F]">Order Number</p>
              <p className="font-mono text-lg font-bold text-[#3D281D]">{activeOrder.id}</p>
            </div>
            <div>
              <p className="text-xs text-[#7C6B5F]">Total</p>
              <p className="text-lg font-bold text-[#3D281D]">{formatINR(activeOrder.total)}</p>
            </div>
            {canAdvanceStatus && activeOrder && (
              <button
                type="button"
                onClick={() => {
                  advanceOrderStatus(activeOrder.id).catch((err) =>
                    showToast(err instanceof Error ? err.message : 'Failed to update status.')
                  );
                }}
                className="px-4 py-2 rounded-lg bg-[#F2EBE0] border border-[#DFD4C5] text-xs font-semibold text-[#3D281D] hover:bg-[#E6DDD0] cursor-pointer"
              >
                Advance Order Status
              </button>
            )}
          </div>

          <div className="space-y-4">
            {STEPS.map((step, idx) => {
              const completed = idx <= currentIdx;
              return (
                <div key={step.status} className="flex items-start gap-4">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                      completed
                        ? 'bg-[#3D281D] text-[#FAF6F0] border-[#3D281D]'
                        : 'bg-[#FAF6F0] text-[#9A8A7E] border-[#E2D7C7]'
                    }`}
                  >
                    {step.icon}
                  </div>
                  <div className="pt-1">
                    <p
                      className={`text-sm font-bold ${
                        completed ? 'text-[#3D281D]' : 'text-[#9A8A7E]'
                      }`}
                    >
                      {step.label}
                    </p>
                    <p className="text-xs text-[#7C6B5F]">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="card-editorial rounded-2xl p-10 text-center">
          <p className="font-serif-editorial text-xl font-bold text-[#3D281D]">
            No matching order found
          </p>
          <p className="text-xs text-[#7C6B5F] mt-1">
            Check your Order ID or select one of your recent orders above.
          </p>
        </div>
      )}
    </div>
  );
};
