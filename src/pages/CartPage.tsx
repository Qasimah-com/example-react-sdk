import { QasimhaAmount, QasimhaWidget, useQasimhaCheckout } from '@qasimha/react-sdk';
import { Link } from 'react-router';
import { useLanguage } from '../language';
import { SHIPPING, useStore } from '../store';
import { ProductArt } from './ProductArt';
import './pages.css';

export default function CartPage() {
  const i18n = useLanguage();
  const store = useStore();
  const { parseReturn } = useQasimhaCheckout();
  // The cancel URL is this page; the hosted checkout appends ?status=cancelled.
  const cancelled = parseReturn()?.type === 'cancelled';

  return (
    <div className="page-cart">
      <h1>{i18n.t('سلة المشتريات', 'Shopping cart')}</h1>
      {cancelled && (
        <div className="banner banner-warn">
          {i18n.t(
            'ألغيت عملية الدفع مع قسّمها وأُعدت إلى السلة. مشترياتك ما زالت محفوظة.',
            'You cancelled the Qasimha checkout and came back to the cart. Your items are still here.',
          )}
        </div>
      )}
      {store.lines.length === 0 ? (
        <div className="card empty">
          <p>{i18n.t('السلة فارغة.', 'Your cart is empty.')}</p>
          <Link to="/" className="btn">
            {i18n.t('تسوّق الآن', 'Start shopping')}
          </Link>
        </div>
      ) : (
        <div className="layout">
          <div className="card lines">
            {store.lines.map((line) => (
              <div key={line.productId} className="line">
                <div className="line-art">
                  <ProductArt image={line.product.image} />
                </div>
                <div className="grow">
                  <div className="name">{line.product.name[i18n.lang]}</div>
                  <QasimhaAmount amount={line.product.price} />
                </div>
                <div className="qty">
                  <button type="button" onClick={() => store.setQuantity(line.productId, line.quantity - 1)}>
                    −
                  </button>
                  <span>{line.quantity}</span>
                  <button type="button" onClick={() => store.setQuantity(line.productId, line.quantity + 1)}>
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
          <aside className="side">
            <div className="card summary">
              <div className="row">
                <span>{i18n.t('المجموع الفرعي', 'Subtotal')}</span>
                <QasimhaAmount amount={store.subtotal} />
              </div>
              <div className="row">
                <span>{i18n.t('الشحن', 'Shipping')}</span>
                <QasimhaAmount amount={SHIPPING} />
              </div>
              <div className="row total">
                <span>{i18n.t('الإجمالي', 'Total')}</span>
                <QasimhaAmount amount={store.total} />
              </div>
              <Link to="/checkout" className="btn">
                {i18n.t('إتمام الشراء', 'Checkout')}
              </Link>
            </div>
            <section className="card benefits">
              <h2>{i18n.t('المزايا والتوفير', 'Savings and benefits')}</h2>
              <div className="tiles">
                <QasimhaWidget type="summary" inlineType={6} amount={store.total} />
              </div>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
