import { Suspense, lazy, useEffect } from 'react';
import { Link, NavLink, Navigate, Route, Routes } from 'react-router';
import { useLanguage } from './language';
import { useStore } from './store';
import './app.css';

const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const ReturnPage = lazy(() => import('./pages/ReturnPage'));
const IntegrationPage = lazy(() => import('./pages/IntegrationPage'));

export function App() {
  const i18n = useLanguage();
  const store = useStore();

  useEffect(() => {
    document.documentElement.lang = i18n.lang;
    document.documentElement.dir = i18n.isAr ? 'rtl' : 'ltr';
  }, [i18n.lang, i18n.isAr]);

  return (
    <>
      <header className="top">
        <div className="container bar">
          <Link to="/" className="logo">
            <span className="logo-mark">◆</span>
            {i18n.t('متجر التقنية', 'Tech Store')}
            <span className="logo-sub">{i18n.t('عرض حزمة React', 'React SDK demo')}</span>
          </Link>
          <nav>
            <NavLink to="/" end>
              {i18n.t('المنتجات', 'Products')}
            </NavLink>
            <NavLink to="/integration">How to integrate</NavLink>
            <NavLink to="/cart" className="cart">
              🛒 {i18n.t('السلة', 'Cart')}
              {store.count > 0 && <span className="count">{store.count}</span>}
            </NavLink>
            <button type="button" className="lang" onClick={i18n.toggle}>
              {i18n.isAr ? 'English' : 'العربية'}
            </button>
          </nav>
        </div>
      </header>
      {store.mode && (
        <div className={store.mode === 'live' ? 'mode-banner mode-live' : 'mode-banner'}>
          <div className="container">
            {store.mode === 'live'
              ? i18n.t(
                  'متصل ببيئة قسّمها التجريبية (Sandbox) — صفحة الدفع حقيقية',
                  'Connected to the Qasimha sandbox — the hosted checkout is real',
                )
              : i18n.t(
                  'وضع المحاكاة — قسّمها وهمية محلية لعرض التدفق بدون اتصال',
                  'Mock mode — a local stand-in for Qasimha so the flow runs offline',
                )}
          </div>
        </div>
      )}
      <main className="container page">
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<ProductsPage />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/checkout/return" element={<ReturnPage />} />
            <Route path="/integration" element={<IntegrationPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <footer className="container foot muted">
        {i18n.t('هذا متجر تجريبي يوضح استخدام', 'A demo store showing')} <code dir="ltr">@qasimha/react-sdk</code>
      </footer>
    </>
  );
}
