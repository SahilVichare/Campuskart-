import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SellerChatDrawer } from './components/SellerChatDrawer';
import { BackToTopButton } from './components/BackToTopButton';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CategoryPage } from './pages/CategoryPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { WishlistPage } from './pages/WishlistPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { AuthPage } from './pages/AuthPage';
import { SellProductPage } from './pages/SellProductPage';
import { AccountDashboardPage } from './pages/AccountDashboardPage';
import { AdminVerificationPage } from './pages/AdminVerificationPage';
import { AboutPage } from './pages/AboutPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { HelpSupportPage } from './pages/HelpSupportPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';

const ScrollToTop: React.FC = () => {
  const { pathname, search, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      const attemptScroll = () => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return true;
        }
        return false;
      };
      if (!attemptScroll()) {
        const t = setTimeout(attemptScroll, 80);
        return () => clearTimeout(t);
      }
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, search, hash]);
  return null;
};

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authLoading } = useMarketplace();
  const location = useLocation();
  if (authLoading) {
    return (
      <div className="ck-page-compact flex items-center justify-center py-20 text-sm text-[#5E4D42]">
        Restoring your Campus Kart session...
      </div>
    );
  }
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }
  return <>{children}</>;
};

const ToastBanner: React.FC = () => {
  const { toastMessage } = useMarketplace();
  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-5 left-5 z-50 px-4 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold shadow-lg border border-[#5E4333]">
      {toastMessage}
    </div>
  );
};

export function App() {
  return (
    <MarketplaceProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#3D281D]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/category/:slug" element={<CategoryPage />} />
              <Route path="/product/:id" element={<ProductDetailsPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route
                path="/checkout"
                element={
                  <RequireAuth>
                    <CheckoutPage />
                  </RequireAuth>
                }
              />
              <Route path="/order-confirmation/:orderId" element={<OrderConfirmationPage />} />
              <Route path="/track-order" element={<OrderTrackingPage />} />
              <Route path="/track-order/:orderId" element={<OrderTrackingPage />} />
              <Route path="/login" element={<AuthPage initialMode="login" />} />
              <Route path="/signup" element={<AuthPage initialMode="signup" />} />
              <Route
                path="/sell"
                element={
                  <RequireAuth>
                    <SellProductPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <RequireAuth>
                    <AccountDashboardPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/seller-dashboard"
                element={
                  <RequireAuth>
                    <AccountDashboardPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/buyer-dashboard"
                element={
                  <RequireAuth>
                    <AccountDashboardPage />
                  </RequireAuth>
                }
              />
              <Route path="/admin-verification" element={<AdminVerificationPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/help" element={<HelpSupportPage />} />
              <Route path="/legal/:doc" element={<LegalPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
          <SellerChatDrawer />
          <BackToTopButton />
          <ToastBanner />
        </div>
      </BrowserRouter>
    </MarketplaceProvider>
  );
}

export default App;
