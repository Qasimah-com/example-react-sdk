import {
  QasimhaAmount,
  QasimhaPayButton,
  QasimhaPaymentOption,
  QasimhaWidget,
  type CheckoutResult,
  type Presentation,
} from '@qasimha/react-sdk';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useLanguage } from '../language';
import { SHIPPING, useStore, type Customer } from '../store';
import './pages.css';

const FIELDS: Array<{ key: keyof Customer; ar: string; en: string; ltr?: boolean }> = [
  { key: 'firstName', ar: 'الاسم الأول', en: 'First name' },
  { key: 'lastName', ar: 'اسم العائلة', en: 'Last name' },
  { key: 'phoneNumber', ar: 'رقم الجوال', en: 'Mobile number', ltr: true },
  { key: 'email', ar: 'البريد الإلكتروني', en: 'Email', ltr: true },
  { key: 'city', ar: 'المدينة', en: 'City' },
  { key: 'line1', ar: 'العنوان', en: 'Address' },
];

export default function CheckoutPage() {
  const i18n = useLanguage();
  const store = useStore();
  const navigate = useNavigate();
  const [method, setMethod] = useState<'card' | 'qasimha'>('qasimha');
  const [presentation, setPresentation] = useState<Presentation>('redirect');
  const [error, setError] = useState<string | null>(null);
  const [customer, setCustomer] = useState<Customer>({
    firstName: 'سارة',
    lastName: 'أحمد',
    phoneNumber: '+966500000001',
    email: 'sara@example.com',
    city: 'الرياض',
    line1: 'طريق الملك فهد',
  });

  // Handed to <QasimhaPayButton>: calls this store's backend, which creates the session.
  const createSession = () => {
    setError(null);
    return store.createSession(customer, i18n.lang);
  };

  const onResult = (result: CheckoutResult) => {
    if (result.type === 'cancelled') {
      setError(i18n.t('ألغيت عملية الدفع.', 'The payment was cancelled.'));
      return;
    }
    const params = new URLSearchParams({ status: result.type === 'success' ? 'confirmed' : result.status });
    if (result.orderId) params.set('orderId', result.orderId);
    if (result.orderReferenceId) params.set('orderReferenceId', result.orderReferenceId);
    void navigate(`/checkout/return?${params}`);
  };

  const onError = (e: unknown) => setError(e instanceof Error ? e.message : String(e));

  if (store.lines.length === 0) {
    return (
      <div className="page-checkout">
        <h1>{i18n.t('إتمام الشراء', 'Checkout')}</h1>
        <div className="card">
          <p>{i18n.t('السلة فارغة.', 'Your cart is empty.')}</p>
          <Link to="/" className="btn">
            {i18n.t('تسوّق الآن', 'Start shopping')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-checkout">
      <h1>{i18n.t('إتمام الشراء', 'Checkout')}</h1>
      <div className="layout">
        <div className="col">
          <section className="card">
            <h2>{i18n.t('بيانات العميل والشحن', 'Customer and shipping')}</h2>
            <div className="form">
              {FIELDS.map((field) => (
                <label key={field.key}>
                  {i18n.t(field.ar, field.en)}
                  <input
                    name={field.key}
                    dir={field.ltr ? 'ltr' : undefined}
                    value={customer[field.key]}
                    onChange={(e) => setCustomer({ ...customer, [field.key]: e.target.value })}
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="card">
            <h2>{i18n.t('طريقة الدفع', 'Payment method')}</h2>
            <div className="methods">
              <label className={method === 'card' ? 'method selected' : 'method'}>
                <input type="radio" name="payment" checked={method === 'card'} onChange={() => setMethod('card')} />
                <span>💳 {i18n.t('بطاقة مدى / ائتمانية', 'mada / credit card')}</span>
                <span className="muted small">{i18n.t('(غير مفعّلة في العرض)', '(not wired in this demo)')}</span>
              </label>
              <QasimhaPaymentOption
                name="payment"
                amount={store.total}
                selected={method === 'qasimha'}
                onSelectedChange={(selected) => selected && setMethod('qasimha')}
              />
            </div>
          </section>
        </div>

        <aside className="card summary">
          <h2>{i18n.t('ملخص الطلب', 'Order summary')}</h2>
          {store.lines.map((line) => (
            <div key={line.productId} className="row">
              <span>
                {line.product.name[i18n.lang]} × {line.quantity}
              </span>
              <QasimhaAmount amount={line.product.price * line.quantity} />
            </div>
          ))}
          <div className="row">
            <span>{i18n.t('الشحن', 'Shipping')}</span>
            <QasimhaAmount amount={SHIPPING} />
          </div>
          <div className="row total">
            <span>{i18n.t('الإجمالي', 'Total')}</span>
            <QasimhaAmount amount={store.total} />
          </div>
          <QasimhaWidget type="summary" inlineType={2} amount={store.total} />

          {method === 'qasimha' ? (
            <>
              <fieldset className="mode">
                <legend>{i18n.t('طريقة عرض صفحة الدفع (للعرض فقط)', 'Checkout presentation (demo switch)')}</legend>
                <label>
                  <input
                    type="radio"
                    name="presentation"
                    checked={presentation === 'redirect'}
                    onChange={() => setPresentation('redirect')}
                  />{' '}
                  {i18n.t('تحويل الصفحة (افتراضي)', 'Redirect (default)')}
                </label>
                <label>
                  <input
                    type="radio"
                    name="presentation"
                    checked={presentation === 'popup'}
                    onChange={() => setPresentation('popup')}
                  />{' '}
                  {i18n.t('نافذة منبثقة', 'Popup window')}
                </label>
              </fieldset>
              <QasimhaPayButton
                createSession={createSession}
                presentation={presentation}
                onResult={onResult}
                onError={onError}
              />
            </>
          ) : (
            <button type="button" className="btn" disabled>
              {i18n.t('ادفع بالبطاقة', 'Pay by card')}
            </button>
          )}
          {error && <div className="banner banner-err">{error}</div>}
        </aside>
      </div>
    </div>
  );
}
