import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest, getAuthToken, resolveApiUrl, setAuthToken } from '../api/client';
import type {
  CartItem,
  CategorySlug,
  ChatThread,
  Order,
  Product,
  UserAccount,
  VerificationRequest,
} from '../types/marketplace';

interface MarketplaceContextType {
  products: Product[];
  productsLoading: boolean;
  refreshProducts: () => Promise<void>;
  trendingProducts: Product[];
  recentlyListedProducts: Product[];
  getProductActivityScore: (product: Product) => number;
  getCategoryCount: (slug: CategorySlug) => number;
  uploadProductImages: (files: File[]) => Promise<string[]>;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'listedTimeAgo' | 'seller'> & { campusLocation?: string }) => Promise<Product>;
  updateProduct: (id: string, updates: Partial<Product> & { campusLocation?: string }) => Promise<Product>;
  deleteProduct: (id: string) => Promise<void>;
  cart: CartItem[];
  addToCart: (productId: string) => boolean;
  updateCartQty: (productId: string, quantity: number) => void;
  getCartQuantity: (productId: string) => number;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  orders: Order[];
  sellerOrders: Order[];
  placeOrder: (orderData: Omit<Order, 'id' | 'createdAt' | 'status' | 'paymentDemoNote'>) => Promise<Order>;
  getOrderById: (id: string) => Order | undefined;
  fetchOrderById: (id: string) => Promise<Order | null>;
  advanceOrderStatus: (id: string) => Promise<void>;
  user: UserAccount | null;
  authLoading: boolean;
  login: (email: string, password: string) => Promise<UserAccount>;
  signup: (account: {
    name: string;
    email: string;
    password: string;
    phone: string;
    college: string;
    degree: string;
    academicYear: string;
  }) => Promise<UserAccount>;
  logout: () => void;
  updateUserProfile: (updates: Partial<UserAccount>) => Promise<void>;
  addSavedAddress: (addr: { label: string; line1: string; city: string; pincode: string }) => Promise<void>;
  verificationRequests: VerificationRequest[];
  submitVerification: (req: {
    fullName: string;
    college: string;
    degree: string;
    academicYear: string;
    documentName: string;
    documentFile?: File | null;
  }) => Promise<void>;
  approveVerification: (requestId: string) => Promise<void>;
  rejectVerification: (requestId: string, adminNote: string) => Promise<void>;
  chatThreads: ChatThread[];
  activeChatProductId: string | null;
  openChatForProduct: (product: Product) => void;
  openChatThread: (conversationId: string) => void;
  refreshConversation: (conversationId: string) => Promise<void>;
  closeChat: () => void;
  sendChatMessage: (productId: string, text: string) => void;
  toggleBlockSeller: (productId: string) => void;
  reportSellerChat: (productId: string) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

const STORAGE_KEYS = {
  CART: 'ck_cart_v7',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState<boolean>(true);
  const [cart, setCart] = useState<CartItem[]>(() => loadFromStorage(STORAGE_KEYS.CART, []));
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [sellerOrders, setSellerOrders] = useState<Order[]>([]);
  const [user, setUser] = useState<UserAccount | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(() => Boolean(getAuthToken()));
  const [verificationRequests, setVerificationRequests] = useState<VerificationRequest[]>([]);
  const [chatThreads, setChatThreads] = useState<ChatThread[]>([]);
  const [activeChatProductId, setActiveChatProductId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const normalizeProduct = (p: Product): Product => ({
    ...p,
    images: (p.images || []).map((img) =>
      img.startsWith('/uploads/') ? resolveApiUrl(img) : img
    ),
    listedTimeAgo: p.listedTimeAgo || 'Recently listed',
  });

  const refreshProducts = async () => {
    setProductsLoading(true);
    try {
      const res = await apiRequest<{ products: Product[] }>('/api/products');
      setProducts((res.products || []).map(normalizeProduct));
    } catch {
      // Keep current list on transient network error
    } finally {
      setProductsLoading(false);
    }
  };

  useEffect(() => {
    refreshProducts();
  }, []);

  useEffect(() => {
    if (!user) {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    }
  }, [cart, user]);

  const syncUserMarketplaceData = async (
    guestCartItems: CartItem[] = [],
    activeRole?: 'student' | 'admin'
  ) => {
    try {
      // Sync any guest cart items into the user's MySQL cart
      for (const item of guestCartItems) {
        try {
          await apiRequest('/api/cart/items', {
            method: 'POST',
            body: JSON.stringify({ productId: item.productId, quantity: item.quantity }),
          });
        } catch {
          // Ignore individual items that fail stock/ownership validation
        }
      }
      localStorage.removeItem(STORAGE_KEYS.CART);

      const verEndpoint = activeRole === 'admin' ? '/api/verifications' : '/api/verifications/me';

      const [cartRes, wishlistRes, myOrdersRes, sellerOrdersRes, chatsRes, verRes] =
        await Promise.all([
          apiRequest<{ cart: { items: CartItem[] } }>('/api/cart'),
          apiRequest<{ items: { productId: string }[] }>('/api/wishlist'),
          apiRequest<{ orders: Order[] }>('/api/orders/my'),
          apiRequest<{ orders: Order[] }>('/api/orders/sales'),
          apiRequest<{ conversations: ChatThread[] }>('/api/conversations'),
          apiRequest<{ requests?: VerificationRequest[]; request?: VerificationRequest | null }>(
            verEndpoint
          ).catch(() => ({ requests: [], request: null })),
        ]);

      setCart(
        (cartRes.cart?.items || []).map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        }))
      );
      setWishlist((wishlistRes.items || []).map((i) => i.productId));
      setOrders(myOrdersRes.orders || []);
      setSellerOrders(sellerOrdersRes.orders || []);
      setChatThreads(chatsRes.conversations || []);
      if (verRes.requests) {
        setVerificationRequests(verRes.requests);
      } else if (verRes.request) {
        setVerificationRequests([verRes.request]);
      } else {
        setVerificationRequests([]);
      }
    } catch {
      // Keep current state if transient network error
    }
  };

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    apiRequest<{ user: UserAccount }>('/api/auth/me')
      .then(async (res) => {
        if (active) {
          setUser(res.user);
          await syncUserMarketplaceData([], res.user.role);
        }
      })
      .catch(() => {
        if (active) {
          setAuthToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setAuthLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const getCategoryCount = (slug: CategorySlug): number => {
    const seenIds = new Set<string>();
    for (const p of products) {
      if (
        p.categorySlug === slug &&
        p.stock > 0 &&
        p.availability === 'Available' &&
        !seenIds.has(p.id)
      ) {
        seenIds.add(p.id);
      }
    }
    return seenIds.size;
  };

  const uploadProductImages = async (files: File[]): Promise<string[]> => {
    const formData = new FormData();
    files.slice(0, 4).forEach((file) => {
      formData.append('images', file);
    });
    const res = await apiRequest<{ urls: string[] }>('/api/products/upload-images', {
      method: 'POST',
      body: formData,
    });
    return res.urls;
  };

  const addProduct = async (
    product: Omit<Product, 'id' | 'createdAt' | 'listedTimeAgo' | 'seller'> & {
      campusLocation?: string;
    }
  ): Promise<Product> => {
    const res = await apiRequest<{ product: Product }>('/api/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
    const created = normalizeProduct(res.product);
    setProducts((prev) => [created, ...prev]);
    showToast(`"${created.name}" listed on Campus Kart!`);
    return created;
  };

  const updateProduct = async (
    id: string,
    updates: Partial<Product> & { campusLocation?: string }
  ): Promise<Product> => {
    const res = await apiRequest<{ product: Product }>(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    const updated = normalizeProduct(res.product);
    setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    showToast('Listing updated.');
    return updated;
  };

  const deleteProduct = async (id: string): Promise<void> => {
    await apiRequest<{ message: string }>(`/api/products/${id}`, {
      method: 'DELETE',
    });
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('Listing removed.');
  };

  // Stock-validated Add to Cart (persisted in MySQL when signed in)
  const addToCart = (productId: string): boolean => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return false;
    if (prod.stock <= 0 || prod.availability === 'Out of Stock' || prod.availability === 'Sold') {
      showToast(`"${prod.name}" is currently Out of Stock.`);
      return false;
    }
    if (user && prod.seller.id === user.id) {
      showToast('You cannot add your own listing to your cart.');
      return false;
    }

    const existing = cart.find((item) => item.productId === productId);
    const currentQty = existing ? existing.quantity : 0;

    if (currentQty >= prod.stock) {
      showToast(`Only ${prod.stock} unit(s) of "${prod.name}" available in stock.`);
      return false;
    }

    const previousCart = cart;
    setCart((prev) => {
      if (existing) {
        return prev.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, cartAddCount: (p.cartAddCount || 0) + 1 } : p
      )
    );
    showToast('Product successfully added to your cart!');

    if (user) {
      apiRequest<{ cart: { items: CartItem[] } }>('/api/cart/items', {
        method: 'POST',
        body: JSON.stringify({ productId, quantity: 1 }),
      })
        .then((res) => {
          setCart(
            (res.cart?.items || []).map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
            }))
          );
        })
        .catch((err) => {
          setCart(previousCart);
          showToast(err instanceof Error ? err.message : 'Could not update cart.');
        });
    }

    return true;
  };

  const updateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const prod = products.find((p) => p.id === productId);
    if (prod && quantity > prod.stock) {
      showToast(`Only ${prod.stock} unit(s) of "${prod.name}" available in stock.`);
      return;
    }

    const previousCart = cart;
    setCart((prev) => {
      const exists = prev.find((i) => i.productId === productId);
      if (!exists) return [...prev, { productId, quantity }];
      return prev.map((i) => (i.productId === productId ? { ...i, quantity } : i));
    });

    if (user) {
      apiRequest<{ cart: { items: CartItem[] } }>(`/api/cart/items/${productId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity }),
      })
        .then((res) => {
          setCart(
            (res.cart?.items || []).map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
            }))
          );
        })
        .catch((err) => {
          setCart(previousCart);
          showToast(err instanceof Error ? err.message : 'Could not update quantity.');
        });
    }
  };

  const getCartQuantity = (productId: string): number =>
    cart.find((item) => item.productId === productId)?.quantity || 0;

  const removeFromCart = (productId: string) => {
    const previousCart = cart;
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    showToast('Removed item from Kart');

    if (user) {
      apiRequest<{ cart: { items: CartItem[] } }>(`/api/cart/items/${productId}`, {
        method: 'DELETE',
      })
        .then((res) => {
          setCart(
            (res.cart?.items || []).map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
            }))
          );
        })
        .catch(() => {
          setCart(previousCart);
        });
    }
  };

  const clearCart = () => {
    setCart([]);
    if (user) {
      apiRequest('/api/cart', { method: 'DELETE' }).catch(() => {});
    }
  };

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const prod = products.find((p) => p.id === item.productId);
        return sum + (prod ? prod.price * item.quantity : 0);
      }, 0),
    [cart, products]
  );

  const toggleWishlist = (productId: string) => {
    if (!user) {
      showToast('Please sign in to save items to your wishlist.');
      return;
    }

    const previous = wishlist;
    const exists = wishlist.includes(productId);
    setWishlist((prev) =>
      exists ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
    showToast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist');

    apiRequest<{ items: { productId: string }[] }>('/api/wishlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    })
      .then((res) => {
        setWishlist((res.items || []).map((i) => i.productId));
      })
      .catch((err) => {
        setWishlist(previous);
        showToast(err instanceof Error ? err.message : 'Could not update wishlist.');
      });
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const placeOrder = async (
    orderData: Omit<Order, 'id' | 'createdAt' | 'status' | 'paymentDemoNote'>
  ): Promise<Order> => {
    const res = await apiRequest<{ order: Order }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        items: orderData.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        deliveryMethod: orderData.deliveryMethod,
        pickupSpot: orderData.pickupSpot,
        address: orderData.address,
        paymentMethod: orderData.paymentMethod,
      }),
    });

    const newOrder = res.order;
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    await refreshProducts();
    showToast(`Order ${newOrder.id} placed!`);
    return newOrder;
  };

  const getOrderById = (id: string) =>
    orders.find((o) => o.id === id) || sellerOrders.find((o) => o.id === id);

  const fetchOrderById = async (id: string): Promise<Order | null> => {
    try {
      const res = await apiRequest<{ order: Order }>(`/api/orders/${id}`);
      return res.order;
    } catch {
      return null;
    }
  };

  const advanceOrderStatus = async (id: string): Promise<void> => {
    const res = await apiRequest<{ order: Order }>(`/api/orders/${id}/status`, {
      method: 'PATCH',
    });
    const updated = res.order;
    setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    setSellerOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    showToast(`Order status updated to "${updated.status}".`);
  };

  // Unified student account authentication (JWT + MySQL)
  const login = async (email: string, password: string): Promise<UserAccount> => {
    const guestCart = [...cart];
    const res = await apiRequest<{ token: string; user: UserAccount }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(res.token);
    setUser(res.user);
    await syncUserMarketplaceData(guestCart, res.user.role);
    showToast(`Welcome back, ${res.user.name}!`);
    return res.user;
  };

  const signup = async (account: {
    name: string;
    email: string;
    password: string;
    phone: string;
    college: string;
    degree: string;
    academicYear: string;
  }): Promise<UserAccount> => {
    const guestCart = [...cart];
    const res = await apiRequest<{ token: string; user: UserAccount }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(account),
    });
    setAuthToken(res.token);
    setUser(res.user);
    await syncUserMarketplaceData(guestCart, res.user.role);
    showToast(`Welcome to Campus Kart, ${res.user.name}!`);
    return res.user;
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
    setCart([]);
    setWishlist([]);
    setOrders([]);
    setSellerOrders([]);
    setVerificationRequests([]);
    setChatThreads([]);
    setActiveChatProductId(null);
    localStorage.removeItem(STORAGE_KEYS.CART);
    showToast('Signed out');
  };

  const updateUserProfile = async (updates: Partial<UserAccount>): Promise<void> => {
    const res = await apiRequest<{ user: UserAccount }>('/api/users/me', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    setUser(res.user);
    showToast('Profile updated');
  };

  const addSavedAddress = async (addr: {
    label: string;
    line1: string;
    city: string;
    pincode: string;
  }): Promise<void> => {
    const res = await apiRequest<{ user: UserAccount }>('/api/users/me/addresses', {
      method: 'POST',
      body: JSON.stringify(addr),
    });
    setUser(res.user);
    showToast('Address saved');
  };

  // Student verification submission & admin-only approval/rejection (MySQL)
  const submitVerification = async (req: {
    fullName: string;
    college: string;
    degree: string;
    academicYear: string;
    documentName: string;
    documentFile?: File | null;
  }): Promise<void> => {
    const formData = new FormData();
    formData.append('fullName', req.fullName);
    formData.append('college', req.college);
    formData.append('degree', req.degree);
    formData.append('academicYear', req.academicYear);
    formData.append('documentName', req.documentName);
    if (req.documentFile) {
      formData.append('document', req.documentFile);
    }

    const res = await apiRequest<{ request: VerificationRequest; user: UserAccount }>(
      '/api/verifications',
      {
        method: 'POST',
        body: formData,
      }
    );

    setVerificationRequests((prev) => [
      res.request,
      ...prev.filter((r) => r.userId !== res.request.userId),
    ]);
    if (res.user) {
      setUser(res.user);
    }
    showToast('Student ID submitted — Verification Pending.');
  };

  const approveVerification = async (requestId: string): Promise<void> => {
    const res = await apiRequest<{ request: VerificationRequest }>(
      `/api/verifications/${requestId}/approve`,
      { method: 'PATCH' }
    );
    setVerificationRequests((prev) =>
      prev.map((r) => (r.id === requestId ? res.request : r))
    );
    if (user && user.id === res.request.userId) {
      setUser((prev) =>
        prev ? { ...prev, studentVerified: true, verificationStatus: 'approved' } : prev
      );
    }
    showToast('Verification request approved.');
  };

  const rejectVerification = async (requestId: string, adminNote: string): Promise<void> => {
    const res = await apiRequest<{ request: VerificationRequest }>(
      `/api/verifications/${requestId}/reject`,
      {
        method: 'PATCH',
        body: JSON.stringify({ adminNote }),
      }
    );
    setVerificationRequests((prev) =>
      prev.map((r) => (r.id === requestId ? res.request : r))
    );
    if (user && user.id === res.request.userId) {
      setUser((prev) =>
        prev ? { ...prev, studentVerified: false, verificationStatus: 'rejected' } : prev
      );
    }
    showToast('Verification request rejected.');
  };

  // Seller Chat Drawer (MySQL-persisted buyer-seller conversations)
  const openChatForProduct = (product: Product) => {
    if (!user) {
      showToast('Please sign in to message the seller.');
      return;
    }
    if (user.id === product.seller.id) {
      showToast('You cannot message yourself on your own listing.');
      return;
    }

    apiRequest<{ conversation: ChatThread }>('/api/conversations', {
      method: 'POST',
      body: JSON.stringify({ productId: product.id }),
    })
      .then((res) => {
        const conv = res.conversation;
        setChatThreads((prev) => {
          const exists = prev.some((t) => t.id === conv.id || t.productId === conv.productId);
          return exists
            ? prev.map((t) => (t.id === conv.id || t.productId === conv.productId ? conv : t))
            : [conv, ...prev];
        });
        setActiveChatProductId(conv.productId);
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Unable to start conversation.');
      });
  };

  const openChatThread = (conversationId: string) => {
    const thread = chatThreads.find((t) => t.id === conversationId);
    if (thread) {
      setActiveChatProductId(thread.productId);
      refreshConversation(conversationId);
    }
  };

  const refreshConversation = async (conversationId: string): Promise<void> => {
    try {
      const res = await apiRequest<{ conversation: ChatThread }>(
        `/api/messages/${conversationId}`
      );
      if (res.conversation) {
        setChatThreads((prev) =>
          prev.map((t) => (t.id === conversationId ? res.conversation : t))
        );
      }
    } catch {
      // Ignore transient polling errors
    }
  };

  const closeChat = () => setActiveChatProductId(null);

  const sendChatMessage = (productId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const thread = chatThreads.find((t) => t.productId === productId);
    if (!thread?.id || thread.blocked) return;

    apiRequest<{ message: ChatThread['messages'][0] }>(
      `/api/conversations/${thread.id}/messages`,
      {
        method: 'POST',
        body: JSON.stringify({ text: trimmed }),
      }
    )
      .then((res) => {
        setChatThreads((prev) =>
          prev.map((t) =>
            t.id === thread.id
              ? { ...t, messages: [...t.messages, res.message] }
              : t
          )
        );
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Failed to send message.');
      });
  };

  const toggleBlockSeller = (productId: string) => {
    const thread = chatThreads.find((t) => t.productId === productId);
    if (!thread?.id) return;

    apiRequest<{ conversation: ChatThread }>(`/api/conversations/${thread.id}/block`, {
      method: 'PATCH',
    })
      .then((res) => {
        setChatThreads((prev) =>
          prev.map((t) => (t.id === thread.id ? res.conversation : t))
        );
        showToast('Updated seller block preference.');
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Could not update block status.');
      });
  };

  const reportSellerChat = (productId: string) => {
    const thread = chatThreads.find((t) => t.productId === productId);
    if (!thread?.id) return;

    apiRequest<{ conversation: ChatThread }>(`/api/conversations/${thread.id}/report`, {
      method: 'PATCH',
    })
      .then((res) => {
        setChatThreads((prev) =>
          prev.map((t) => (t.id === thread.id ? res.conversation : t))
        );
        showToast('Conversation reported to Campus Kart safety team.');
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Could not report conversation.');
      });
  };

  const getProductActivityScore = (product: Product): number => {
    const orderQty = orders.reduce(
      (sum, o) => sum + (o.items.find((i) => i.productId === product.id)?.quantity || 0),
      0
    );
    const inCartQty = cart.find((c) => c.productId === product.id)?.quantity || 0;
    const wishlistedScore = wishlist.includes(product.id) ? 1 : 0;
    return (
      (product.salesCount || 0) * 3 +
      (product.cartAddCount || 0) * 2 +
      orderQty * 3 +
      inCartQty * 2 +
      wishlistedScore
    );
  };

  // Trending: ONLY active products with genuine marketplace activity, sorted by activity score
  const trendingProducts = useMemo(() => {
    return products
      .filter((p) => p.stock > 0 && p.availability === 'Available')
      .map((p) => ({ product: p, score: getProductActivityScore(p) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.product);
  }, [products, orders, cart, wishlist]);

  // Recently Listed: ALL active listings sorted descending by createdAt (newest first)
  const recentlyListedProducts = useMemo(() => {
    return products
      .filter((p) => p.stock > 0 && p.availability === 'Available')
      .slice()
      .sort((a, b) => {
        const tB = new Date(b.createdAt || 0).getTime();
        const tA = new Date(a.createdAt || 0).getTime();
        return tB - tA;
      });
  }, [products]);

  return (
    <MarketplaceContext.Provider
      value={{
        products,
        productsLoading,
        refreshProducts,
        trendingProducts,
        recentlyListedProducts,
        getProductActivityScore,
        getCategoryCount,
        uploadProductImages,
        addProduct,
        updateProduct,
        deleteProduct,
        cart,
        addToCart,
        updateCartQty,
        getCartQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        wishlist,
        toggleWishlist,
        isWishlisted,
        orders,
        sellerOrders,
        placeOrder,
        getOrderById,
        fetchOrderById,
        advanceOrderStatus,
        user,
        authLoading,
        login,
        signup,
        logout,
        updateUserProfile,
        addSavedAddress,
        verificationRequests,
        submitVerification,
        approveVerification,
        rejectVerification,
        chatThreads,
        activeChatProductId,
        openChatForProduct,
        openChatThread,
        refreshConversation,
        closeChat,
        sendChatMessage,
        toggleBlockSeller,
        reportSellerChat,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return ctx;
}
