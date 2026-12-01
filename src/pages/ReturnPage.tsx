import { QasimhaAmount, useQasimhaReturn } from '@qasimha/react-sdk';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useLanguage } from '../language';
import { useStore, type ConfirmedOrder } from '../store';
import './pages.css';

type OrderState =
  | { orderId: string; status: 'error' }
  | { orderId: string; status: 'ready'; order: ConfirmedOrder };

export default function ReturnPage() {
  const i18n = useLanguage();
  const { confirm, clear } = useStore();
  const qasimha = useQasimhaReturn();
  const r = qasimha?.result ?? null;
  const orderId = r && r.type !== 'cancelled' && r.orderId && !qasimha?.relayedToOpener ? r.orderId : undefined;
  const [order, setOrder] = useState<OrderState | null>(null);

  // The return URL is a navigation, not a proof: the store backend reads the order (orders.get).
  useEffect(() => {
    if (!orderId) return;
    let active = true;
    confirm(orderId).then(
      (o) => {
        if (!active) return;
        if (o.paid) clear();
        setOrder({ orderId, status: 'ready', order: o });
      },
      () => active && setOrder({ orderId, status: 'error' }),
    );
    return () => {
      active = false;
    };
  }, [orderId, confirm, clear]);

  if (!qasimha) return null;

  if (qasimha.relayedToOpener) {
    return (
      <div className="page-return">
        <div className="card center">
          <p>
            {i18n.t(
              'تم إرسال النتيجة إلى المتجر. يمكنك إغلاق هذه النافذة.',
              'The result was sent back to the store. You can close this window.',
            )}
          </p>
        </div>
      </div>
    );
  }

  if (!r) {
    return (
      <div className="page-return">
        <div className="card center">
          <p>{i18n.t('لا توجد نتيجة دفع في هذا الرابط.', 'There is no payment result in this link.')}</p>
          <Link to="/" className="btn">
            {i18n.t('العودة إلى المتجر', 'Back to the store')}
          </Link>
        </div>
      </div>
    );
  }

  const current = order && order.orderId === orderId ? order : null;

  return (
    <div className="page-return">
      <div className="card result">
        <h1>{i18n.t('نتيجة الدفع', 'Payment result')}</h1>

        <div className="step">
          <span className="num">1</span>
          <div>
            <strong>{i18n.t('ما قرأته الحزمة من رابط العودة', 'What the SDK read from the return URL')}</strong>
            <pre className="code">{JSON.stringify(r, null, 2)}</pre>
            <p className="muted small">
              {i18n.t('هذا مجرد تنقّل وليس إثباتًا للدفع.', 'This is a navigation, not a proof of payment.')}
            </p>
          </div>
        </div>

        <div className="step">
          <span className="num">2</span>
          <div className="grow">
            <strong>
              {i18n.t('تأكيد الخادم عبر orders.get بالمفتاح السري', 'Server confirmation with orders.get (secret key)')}
            </strong>
            {r.type === 'cancelled' ? (
              <div className="banner banner-warn">{i18n.t('ألغى العميل الدفع.', 'The shopper cancelled the payment.')}</div>
            ) : !current ? (
              orderId && <p className="muted">{i18n.t('جارٍ التحقق من الطلب…', 'Checking the order…')}</p>
            ) : current.status === 'error' ? (
              <div className="banner banner-err">{i18n.t('تعذّر التحقق من الطلب.', 'Could not verify the order.')}</div>
            ) : (
              <>
                {current.order.paid ? (
                  <div className="banner banner-ok">
                    ✅ {i18n.t('تم تأكيد الطلب ودفع الدفعة الأولى.', 'Order confirmed and the first instalment is paid.')}
                  </div>
                ) : (
                  <div className="banner banner-err">
                    {i18n.t('لم يكتمل الدفع — حالة الطلب:', 'Payment not completed — order status:')}{' '}
                    {current.order.status}
                  </div>
                )}
                <dl>
                  <dt>{i18n.t('رقم طلب قسّمها', 'Qasimha order id')}</dt>
                  <dd dir="ltr">{current.order.id}</dd>
                  <dt>{i18n.t('مرجع المتجر', 'Store reference')}</dt>
                  <dd dir="ltr">{current.order.orderReferenceId}</dd>
                  <dt>{i18n.t('الحالة', 'Status')}</dt>
                  <dd>{current.order.status}</dd>
                  {current.order.totalAmount !== null && (
                    <>
                      <dt>{i18n.t('المبلغ', 'Amount')}</dt>
                      <dd>
                        <QasimhaAmount amount={current.order.totalAmount} />
                      </dd>
                    </>
                  )}
                </dl>
              </>
            )}
          </div>
        </div>

        <div className="actions">
          <Link to="/" className="btn">
            {i18n.t('متابعة التسوق', 'Continue shopping')}
          </Link>
          {r.type !== 'success' && (
            <Link to="/checkout" className="btn btn-ghost">
              {i18n.t('حاول مرة أخرى', 'Try again')}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
