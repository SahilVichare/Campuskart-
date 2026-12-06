import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BadgeCheck,
  Clock,
  Edit3,
  Heart,
  MessageCircle,
  Package,
  Plus,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Store,
  Trash2,
  TrendingUp,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { CAMPUS_COLLEGE } from '../data/colleges';
import { ALL_DEGREES } from '../data/degrees';
import { CAMPUS_PICKUP_ZONES } from '../data/pickupZones';
import { formatINR } from '../utils/formatCurrency';
import { ProductImage } from '../components/ProductImage';
import { BrandLogo } from '../components/BrandLogo';
import { usePersistentForm } from '../hooks/usePersistentForm';
import type { Product } from '../types/marketplace';

type DashboardTab =
  | 'profile'
  | 'orders'
  | 'listings'
  | 'sales'
  | 'wishlist'
  | 'cart'
  | 'messages'
  | 'verification'
  | 'settings';

export const AccountDashboardPage: React.FC = () => {
  const {
    user,
    orders,
    sellerOrders,
    products,
    wishlist,
    cart,
    chatThreads,
    openChatThread,
    updateProduct,
    deleteProduct,
    advanceOrderStatus,
    updateUserProfile,
    submitVerification,
    verificationRequests,
    logout,
    showToast,
  } = useMarketplace();

  const [searchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as DashboardTab) || 'profile';
  const [tab, setTab] = useState<DashboardTab>(initialTab);

  // Edit listing modal state (persisted across refresh)
  const {
    values: editDraft,
    setField: setEditField,
    setAllFields: setAllEditFields,
    clearDraft: clearEditDraft,
  } = usePersistentForm(
    'edit_listing',
    {
      editingProductId: '',
      editPrice: '',
      editStock: '1',
      editPickupZone: CAMPUS_PICKUP_ZONES[0],
      editImages: [] as string[],
    },
    user?.id
  );

  const editing = editDraft.editingProductId
    ? products.find((p) => p.id === editDraft.editingProductId) || null
    : null;

  // Student Verification form state (persisted across refresh)
  const {
    values: verForm,
    setField: setVerField,
    clearDraft: clearVerDraft,
    restoredFromDraft: verRestored,
  } = usePersistentForm(
    'student_verification',
    {
      verName: user?.name || '',
      verDegree: user?.degree || ALL_DEGREES[0],
      verYear: user?.academicYear || 'Second Year (SY)',
      verDocName: '',
    },
    user?.id
  );
  const [verDocFile, setVerDocFile] = useState<File | null>(null);
  const verCollege = CAMPUS_COLLEGE;

  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileDegree, setProfileDegree] = useState(user?.degree || ALL_DEGREES[0]);
  const [profileYear, setProfileYear] = useState(user?.academicYear || 'Second Year (SY)');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfilePhone(user.phone);
      setProfileDegree(user.degree);
      setProfileYear(user.academicYear);
    }
  }, [user]);

  useEffect(() => {
    const t = searchParams.get('tab') as DashboardTab;
    if (t) setTab(t);
  }, [searchParams]);

  const userReq = user
    ? verificationRequests.find((r) => r.userId === user.id)
    : undefined;
  const effectiveVerificationStatus =
    userReq?.status || user?.verificationStatus || 'not-submitted';

  const myListings = products.filter((p) => (user ? p.seller.id === user.id : false));
  const displayedListings = myListings;
  const savedItems = products.filter((p) => wishlist.includes(p.id));
  const cartItems = cart
    .map((c) => {
      const p = products.find((prod) => prod.id === c.productId);
      return p ? { ...c, product: p } : null;
    })
    .filter(Boolean) as { productId: string; quantity: number; product: Product }[];

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVerDocFile(file);
    setVerField('verDocName', file.name);
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verForm.verDocName) return;
    try {
      await submitVerification({
        fullName: verForm.verName || user?.name || 'Student',
        college: verCollege,
        degree: verForm.verDegree,
        academicYear: verForm.verYear,
        documentName: verForm.verDocName,
        documentFile: verDocFile,
      });
      setVerDocFile(null);
      clearVerDraft();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to submit verification.');
    }
  };

  const openEdit = (p: Product) => {
    setAllEditFields(() => ({
      editingProductId: p.id,
      editPrice: String(p.price),
      editStock: String(p.stock),
      editPickupZone: p.seller.campusLocation || CAMPUS_PICKUP_ZONES[0],
      editImages: [...p.images],
    }));
  };

  const handleRemoveEditImage = (indexToRemove: number) => {
    setEditField(
      'editImages',
      editDraft.editImages.filter((_, idx) => idx !== indexToRemove)
    );
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const nextStock = Math.max(0, Number(editDraft.editStock) || 0);
    try {
      await updateProduct(editing.id, {
        price: Number(editDraft.editPrice) || editing.price,
        stock: nextStock,
        availability: nextStock === 0 ? 'Out of Stock' : 'Available',
        images: editDraft.editImages,
        campusLocation: editDraft.editPickupZone,
        pickupOptions: [
          editDraft.editPickupZone,
          ...editing.pickupOptions.filter((o) => o !== editDraft.editPickupZone),
        ].slice(0, 3),
      });
      clearEditDraft();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update listing.');
    }
  };

  const tabs: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'My Profile', icon: <User className="w-3.5 h-3.5" /> },
    { id: 'orders', label: 'My Orders', icon: <Package className="w-3.5 h-3.5" /> },
    { id: 'listings', label: 'My Listings', icon: <Store className="w-3.5 h-3.5" /> },
    { id: 'sales', label: 'My Sales', icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { id: 'wishlist', label: 'Wishlist', icon: <Heart className="w-3.5 h-3.5" /> },
    { id: 'cart', label: 'Shopping Cart', icon: <ShoppingCart className="w-3.5 h-3.5" /> },
    { id: 'messages', label: 'Messages', icon: <MessageCircle className="w-3.5 h-3.5" /> },
    {
      id: 'verification',
      label: 'Student Verification',
      icon: <ShieldCheck className="w-3.5 h-3.5" />,
    },
    { id: 'settings', label: 'Account Settings', icon: <Settings className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="ck-page-compact">
      {/* Header */}
      <div className="bg-[#F2EBE0] border border-[#DFD4C5] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <BrandLogo size="sm" />
            {effectiveVerificationStatus === 'approved' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EFE7DC] border border-[#DFD4C5] text-[10.5px] font-bold text-[#3D281D]">
                <BadgeCheck className="w-3.5 h-3.5" /> Verified Student
              </span>
            )}
            {effectiveVerificationStatus === 'pending' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/80 border border-[#DFD4C5] text-[10.5px] font-bold text-[#3D281D]">
                <Clock className="w-3.5 h-3.5" /> Verification Pending
              </span>
            )}
          </div>
          <h1 className="font-serif-editorial text-3xl font-bold text-[#3D281D]">
            {user ? `Welcome, ${user.name}` : 'Your Campus Kart Account'}
          </h1>
          <p className="text-xs text-[#5E4D42]">
            {CAMPUS_COLLEGE} {user ? `• ${user.degree}` : '• Sign in to sync your profile, orders, and listings'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/sell"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Sell a Product
          </Link>
          {user ? (
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2.5 rounded-xl border border-[#CBBCA8] bg-white/80 text-xs font-semibold text-[#3D281D] cursor-pointer"
            >
              Sign Out
            </button>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2.5 rounded-xl border border-[#CBBCA8] bg-white/80 text-xs font-semibold text-[#3D281D]"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>

      {/* Unified Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E6DDD0] pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === t.id
                ? 'bg-[#3D281D] text-[#FAF6F0]'
                : 'bg-[#FDFBF7] border border-[#E6DDD0] text-[#5E4D42] hover:bg-[#F5EFE6]'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: PROFILE */}
      {tab === 'profile' && (
        <div className="card-editorial rounded-2xl p-6 max-w-xl space-y-3 text-sm">
          <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">My Profile</h2>
          <p>
            <span className="text-[#7C6B5F]">Full Name:</span>{' '}
            <strong>{user?.name || 'Guest Student'}</strong>
          </p>
          <p>
            <span className="text-[#7C6B5F]">Email:</span>{' '}
            <strong>{user?.email || 'Not signed in'}</strong>
          </p>
          <p>
            <span className="text-[#7C6B5F]">College / University:</span>{' '}
            <strong>{CAMPUS_COLLEGE}</strong>
          </p>
          <p>
            <span className="text-[#7C6B5F]">Degree / Course:</span>{' '}
            <strong>{user?.degree || '—'}</strong>
          </p>
          <p>
            <span className="text-[#7C6B5F]">Verification Status:</span>{' '}
            <strong className="capitalize">{effectiveVerificationStatus.replace('-', ' ')}</strong>
          </p>
        </div>
      )}

      {/* TAB: ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="card-editorial rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="font-mono text-sm font-bold text-[#3D281D]">{order.id}</p>
                <p className="text-xs text-[#7C6B5F]">
                  {order.items.map((i) => i.name).join(', ')} • Status: {order.status}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-sm text-[#3D281D]">{formatINR(order.total)}</span>
                <Link
                  to={`/track-order/${order.id}`}
                  className="px-3.5 py-1.5 rounded-lg bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold"
                >
                  Track Order
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB: MY LISTINGS */}
      {tab === 'listings' && (
        <div className="space-y-3">
          {displayedListings.length === 0 ? (
            <div className="card-editorial rounded-2xl p-8 text-center space-y-3">
              <p className="font-serif-editorial text-xl font-bold text-[#3D281D]">
                You haven&apos;t listed any items yet
              </p>
              <p className="text-xs text-[#7C6B5F]">
                List textbooks, electronics, watches, footwear, or dorm essentials for Atharva University students.
              </p>
              <Link
                to="/sell"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Sell a Product
              </Link>
            </div>
          ) : (
            displayedListings.map((p) => (
              <div
                key={p.id}
                className="card-editorial rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-12 rounded-lg overflow-hidden bg-[#F2EBE0] shrink-0">
                    <ProductImage src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <Link
                      to={`/product/${p.id}`}
                      className="font-serif-editorial text-base font-semibold text-[#3D281D] hover:underline"
                    >
                      {p.name}
                    </Link>
                    <p className="text-xs text-[#7C6B5F]">
                      {formatINR(p.price)} • {p.condition} • Stock: {p.stock}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E2D7C7] bg-[#FAF6F0] text-xs font-semibold text-[#3D281D] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteProduct(p.id).catch((err) =>
                        showToast(err instanceof Error ? err.message : 'Failed to delete listing.')
                      );
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E2D7C7] bg-[#F5EFE6] text-xs font-semibold text-[#5E4D42] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB: MY SALES */}
      {tab === 'sales' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="card-editorial rounded-2xl p-5">
              <p className="text-xs text-[#7C6B5F]">Active Listings</p>
              <p className="font-serif-editorial text-2xl font-bold text-[#3D281D] mt-1">
                {displayedListings.filter((p) => p.stock > 0 && p.availability === 'Available').length}
              </p>
            </div>
            <div className="card-editorial rounded-2xl p-5">
              <p className="text-xs text-[#7C6B5F]">Sold / Out of Stock</p>
              <p className="font-serif-editorial text-2xl font-bold text-[#3D281D] mt-1">
                {displayedListings.filter((p) => p.stock === 0 || p.availability === 'Sold' || p.availability === 'Out of Stock').length}
              </p>
            </div>
            <div className="card-editorial rounded-2xl p-5">
              <p className="text-xs text-[#7C6B5F]">Incoming Orders</p>
              <p className="font-serif-editorial text-2xl font-bold text-[#3D281D] mt-1">
                {sellerOrders.length}
              </p>
            </div>
            <div className="card-editorial rounded-2xl p-5">
              <p className="text-xs text-[#7C6B5F]">Total Sales Volume</p>
              <p className="font-serif-editorial text-2xl font-bold text-[#3D281D] mt-1">
                {formatINR(
                  sellerOrders.reduce(
                    (s, o) =>
                      s + o.items.reduce((itemSum, i) => itemSum + i.price * i.quantity, 0),
                    0
                  )
                )}
              </p>
            </div>
          </div>

          {sellerOrders.length === 0 ? (
            <div className="card-editorial rounded-2xl p-8 text-center text-xs text-[#7C6B5F]">
              No incoming orders for your listings yet.
            </div>
          ) : (
            <div className="space-y-3">
              {sellerOrders.map((order) => (
                <div
                  key={order.id}
                  className="card-editorial rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-mono text-sm font-bold text-[#3D281D]">{order.id}</p>
                    <p className="text-xs text-[#7C6B5F]">
                      {order.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')} • Status:{' '}
                      <strong>{order.status}</strong>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {order.status !== 'Delivered' && (
                      <button
                        type="button"
                        onClick={() => {
                          advanceOrderStatus(order.id).catch((err) =>
                            showToast(
                              err instanceof Error ? err.message : 'Could not advance order status.'
                            )
                          );
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#F2EBE0] border border-[#DFD4C5] text-xs font-semibold text-[#3D281D] cursor-pointer"
                      >
                        Advance Status
                      </button>
                    )}
                    <Link
                      to={`/track-order/${order.id}`}
                      className="px-3 py-1.5 rounded-lg bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold"
                    >
                      View Order
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: WISHLIST */}
      {tab === 'wishlist' && (
        <div className="card-editorial rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
              Saved Wishlist ({savedItems.length})
            </h2>
            <Link to="/wishlist" className="text-xs font-semibold underline text-[#3D281D]">
              Open Wishlist Page
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {savedItems.map((item) => (
              <Link
                key={item.id}
                to={`/product/${item.id}`}
                className="p-3 rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] flex items-center justify-between gap-2"
              >
                <span className="text-xs font-semibold text-[#3D281D] truncate">{item.name}</span>
                <span className="text-xs font-bold text-[#3D281D] shrink-0">
                  {formatINR(item.price)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* TAB: CART */}
      {tab === 'cart' && (
        <div className="card-editorial rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
              Shopping Cart ({cartItems.length})
            </h2>
            <Link to="/cart" className="text-xs font-semibold underline text-[#3D281D]">
              Go to Cart &amp; Checkout
            </Link>
          </div>
          {cartItems.length === 0 ? (
            <p className="text-xs text-[#7C6B5F]">Your cart is currently empty.</p>
          ) : (
            cartItems.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex items-center justify-between py-2 border-b border-[#EFE7DC] text-sm"
              >
                <span>
                  {product.name} × {quantity}
                </span>
                <span className="font-bold">{formatINR(product.price * quantity)}</span>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB: MESSAGES */}
      {tab === 'messages' && (
        <div className="space-y-3">
          {chatThreads.length === 0 ? (
            <div className="card-editorial rounded-2xl p-8 text-center text-xs text-[#7C6B5F]">
              No conversations yet. Message a seller from any product page or wait for buyer inquiries on your listings.
            </div>
          ) : (
            chatThreads.map((thread) => {
              const isSeller = user && thread.sellerId === user.id;
              const otherName = isSeller ? thread.buyerName || 'Campus Buyer' : thread.sellerName;
              const lastMsg = thread.messages[thread.messages.length - 1];
              return (
                <div
                  key={thread.id || thread.productId}
                  className="card-editorial rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-10 rounded-lg overflow-hidden bg-[#F2EBE0] shrink-0">
                      <ProductImage src={thread.productImage} alt={thread.productName} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#3D281D] truncate">
                        {otherName} • {thread.productName}
                      </p>
                      <p className="text-xs text-[#7C6B5F] truncate">
                        {lastMsg ? lastMsg.text : 'No messages yet'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => thread.id && openChatThread(thread.id)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold cursor-pointer"
                  >
                    Open Chat
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB: STUDENT VERIFICATION */}
      {tab === 'verification' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 card-editorial rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="font-serif-editorial text-2xl font-bold text-[#3D281D]">
                Verify Your Student Identity
              </h2>
              <p className="text-xs text-[#7C6B5F] mt-1">
                Upload your college ID card (image or PDF). Uploaded IDs are kept private and
                reviewed only by authorised Campus Kart administrators.
              </p>
            </div>

            {effectiveVerificationStatus === 'approved' && (
              <div className="bg-[#EFE7DC] border border-[#DFD4C5] rounded-xl p-4 flex items-center gap-3 text-sm text-[#3D281D]">
                <BadgeCheck className="w-5 h-5 shrink-0" />
                <div>
                  <p className="font-bold">Verified Student</p>
                  <p className="text-xs">
                    Your student badge is active on your profile and product listings.
                  </p>
                </div>
              </div>
            )}

            {effectiveVerificationStatus === 'pending' && (
              <div className="bg-[#F2EBE0] border border-[#DFD4C5] rounded-xl p-4 flex items-center gap-3 text-sm text-[#3D281D]">
                <Clock className="w-5 h-5 shrink-0" />
                <div>
                  <p className="font-bold">Verification Pending</p>
                  <p className="text-xs">
                    Your ID ({userReq?.documentName}) is awaiting administrator review.
                  </p>
                </div>
              </div>
            )}

            {effectiveVerificationStatus === 'rejected' && (
              <div className="bg-[#F3ECE1] border border-[#DFD4C5] rounded-xl p-4 flex items-center gap-3 text-sm text-[#3D281D]">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <div>
                  <p className="font-bold">Verification Rejected — Please Resubmit</p>
                  <p className="text-xs">{userReq?.adminNote}</p>
                </div>
              </div>
            )}

            {(effectiveVerificationStatus === 'not-submitted' ||
              effectiveVerificationStatus === 'rejected') && (
              <form onSubmit={handleVerificationSubmit} className="space-y-3.5 pt-2">
                {verRestored && (verForm.verName || verForm.verDocName) && (
                  <div className="bg-[#EFE7DC] border border-[#DFD4C5] rounded-lg px-3 py-2 flex items-center justify-between text-xs text-[#3D281D]">
                    <span>Your previous verification draft has been restored.</span>
                    <button
                      type="button"
                      onClick={clearVerDraft}
                      className="font-bold underline cursor-pointer"
                    >
                      Discard
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                      Full Name *
                    </label>
                    <input
                      required
                      value={verForm.verName}
                      onChange={(e) => setVerField('verName', e.target.value)}
                      placeholder="Riya Deshmukh"
                      className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                      College / University
                    </label>
                    <input
                      readOnly
                      value={CAMPUS_COLLEGE}
                      className="w-full h-10 px-3 rounded-lg bg-[#F5EFE6] border border-[#E2D7C7] text-sm text-[#5E4D42] cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                      Degree / Course *
                    </label>
                    <select
                      value={verForm.verDegree}
                      onChange={(e) => setVerField('verDegree', e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
                    >
                      {ALL_DEGREES.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                      Academic Year *
                    </label>
                    <select
                      value={verForm.verYear}
                      onChange={(e) => setVerField('verYear', e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
                    >
                      <option>First Year (FY)</option>
                      <option>Second Year (SY)</option>
                      <option>Third Year (TY)</option>
                      <option>Final Year</option>
                      <option>Postgraduate</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                    Student ID Card Upload (Image or PDF) *
                  </label>
                  <label className="flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-[#D7CBB9] bg-[#FAF6F0] text-xs font-semibold text-[#3D281D] cursor-pointer hover:bg-[#F5EFE6]">
                    <Upload className="w-4 h-4" />
                    <span>
                      {verForm.verDocName
                        ? verDocFile
                          ? `Selected: ${verForm.verDocName}`
                          : `Previously selected: ${verForm.verDocName} (please re-attach file)`
                        : 'Choose ID Image or PDF'}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      required={!verDocFile}
                      onChange={handleDocUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold cursor-pointer"
                >
                  Submit for Verification
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-5 bg-[#F5EFE6] border border-[#E6DDD0] rounded-2xl p-6 space-y-3">
            <h3 className="font-serif-editorial text-lg font-bold text-[#3D281D]">
              Security &amp; Privacy
            </h3>
            <ul className="space-y-2 text-xs text-[#5E4D42] list-disc pl-4">
              <li>Uploaded ID cards are never displayed publicly on your profile.</li>
              <li>Student ID numbers are hidden from buyers and sellers.</li>
              <li>Verification badges appear only after administrator approval.</li>
            </ul>
            <div className="pt-2 border-t border-[#E6DDD0]">
              <Link
                to="/admin-verification"
                className="text-xs font-semibold text-[#3D281D] underline underline-offset-4"
              >
                Authorised Admin Review Portal →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* TAB: SETTINGS */}
      {tab === 'settings' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSavingProfile(true);
            try {
              await updateUserProfile({
                name: profileName,
                phone: profilePhone,
                degree: profileDegree,
                academicYear: profileYear,
              });
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Failed to update profile.');
            } finally {
              setSavingProfile(false);
            }
          }}
          className="card-editorial rounded-2xl p-6 max-w-lg space-y-4"
        >
          <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
            Edit Profile &amp; Account Settings
          </h2>
          <div>
            <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
              Full Name *
            </label>
            <input
              required
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
              Phone Number *
            </label>
            <input
              required
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
              Campus / University
            </label>
            <input
              readOnly
              value={CAMPUS_COLLEGE}
              className="w-full h-10 px-3 rounded-lg bg-[#F5EFE6] border border-[#E2D7C7] text-sm text-[#5E4D42] cursor-not-allowed"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Degree / Course
              </label>
              <select
                value={profileDegree}
                onChange={(e) => setProfileDegree(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              >
                {ALL_DEGREES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Academic Year
              </label>
              <select
                value={profileYear}
                onChange={(e) => setProfileYear(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              >
                <option>First Year (FY)</option>
                <option>Second Year (SY)</option>
                <option>Third Year (TY)</option>
                <option>Final Year</option>
                <option>Postgraduate</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold hover:bg-[#2A1A12] disabled:opacity-60 cursor-pointer"
          >
            {savingProfile ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>
      )}

      {/* Edit Listing Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={saveEdit}
            className="max-w-sm w-full bg-[#FDFBF7] border border-[#E6DDD0] rounded-2xl p-6 space-y-4"
          >
            <h3 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
              Edit {editing.name}
            </h3>
            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">Price (₹)</label>
              <input
                type="number"
                value={editDraft.editPrice}
                onChange={(e) => setEditField('editPrice', e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Available Stock
              </label>
              <input
                type="number"
                min={0}
                value={editDraft.editStock}
                onChange={(e) => setEditField('editStock', e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Campus Pickup Zone
              </label>
              <select
                value={editDraft.editPickupZone}
                onChange={(e) => setEditField('editPickupZone', e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              >
                {CAMPUS_PICKUP_ZONES.map((zone) => (
                  <option key={zone} value={zone}>
                    {zone}
                  </option>
                ))}
              </select>
            </div>
            {editDraft.editImages.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-[#5E4D42] mb-1.5">
                  Product Photographs
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {editDraft.editImages.map((img, i) => (
                    <div
                      key={`${img}-${i}`}
                      className="relative aspect-[4/3] rounded-lg overflow-hidden border border-[#E6DDD0] bg-[#F2EBE0]"
                    >
                      <ProductImage
                        src={img}
                        alt={`${editing.name} ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveEditImage(i)}
                        aria-label={`Remove photograph ${i + 1}`}
                        title="Remove photograph"
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#3D281D]/90 text-[#FAF6F0] border border-[#FAF6F0]/40 flex items-center justify-center shadow-sm hover:bg-[#200C03] hover:scale-105 transition-all cursor-pointer"
                      >
                        <X className="w-3 h-3" strokeWidth={2.25} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={clearEditDraft}
                className="px-4 py-2 rounded-lg border border-[#E2D7C7] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
