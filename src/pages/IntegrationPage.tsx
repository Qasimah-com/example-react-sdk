import './pages.css';

interface Step {
  title: string;
  body: string;
  file: string;
  code: string;
}

const STEPS: Step[] = [
  {
    title: 'Install the package',
    body: 'One browser package. It never holds a secret key.',
    file: 'terminal',
    code: `npm install @qasimha/react-sdk`,
  },
  {
    title: 'Configure the SDK from your backend',
    body: 'Your backend returns the publishable key (pk_…), the language and the return URLs. The provider renders its fallback until the config is loaded.',
    file: 'main.tsx',
    code: `import { QasimhaProvider, type QasimhaConfig } from '@qasimha/react-sdk';

const loadConfig = (): Promise<QasimhaConfig> =>
  fetch('/api/qasimha/config').then((r) => r.json());

createRoot(document.getElementById('root')!).render(
  <QasimhaProvider loadConfig={loadConfig} fallback={<Spinner />}>
    <App />
  </QasimhaProvider>,
);

// GET /api/qasimha/config  →
// { "publicKey": "pk_test_…", "language": "ar",
//   "merchantUrl": { "success": "https://shop.example/checkout/return",
//                    "failure": "https://shop.example/checkout/return",
//                    "cancel":  "https://shop.example/cart" } }`,
  },
  {
    title: 'Show the Qasimha widget on product and cart pages',
    body: 'The SDK loads and configures the widget from the same config. It fetches the plans with the publishable key and renders nothing when the amount is out of range.',
    file: 'ProductPage.tsx',
    code: `import { QasimhaWidget } from '@qasimha/react-sdk';
// config from your backend: { ..., widget: { scriptUrl: 'https://…/qasimha-widget.js' } }

<QasimhaWidget type="summary" amount={product.price} />
<QasimhaWidget type="summary" inlineType={6} amount={cart.total} />
<QasimhaWidget type="faq" />`,
  },
  {
    title: 'Add Qasimha as a payment method and the pay button',
    body: 'On click the SDK calls your createSession, which asks your backend to create the session, then opens the hosted checkout.',
    file: 'CheckoutPage.tsx',
    code: `import { QasimhaPaymentOption, QasimhaPayButton, useQasimhaCheckout } from '@qasimha/react-sdk';

<QasimhaPaymentOption amount={total} selected={payWithQasimha} onSelectedChange={setPayWithQasimha} />

<QasimhaPayButton
  createSession={createSession}
  presentation="redirect"            // or "popup"
  onResult={onResult} />

const createSession = () =>
  fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: cart.items }),
  }).then((r) => r.json());          // → { paymentUrl, orderId }

// Or without the component, from a click handler:
const { pay } = useQasimhaCheckout();
await pay({ createSession });`,
  },
  {
    title: 'Create the session on your server with the secret key',
    body: 'Your server prices the basket from its own catalogue (never from the browser) and uses a server SDK.',
    file: 'server (Node.js)',
    code: `import Qasimha from '@qasimha/sdk';
const qasimha = new Qasimha({ apiKey: process.env.QASIMHA_API_KEY });

app.post('/api/checkout', async (req, res) => {
  const basket = priceFromCatalogue(req.body.items);
  const session = await qasimha.checkout.createSession({
    orderReferenceId: newOrderId(),
    totalAmount: basket.total,
    items: basket.items,
    consumer: { firstName, lastName, phoneNumber, email },
    shippingAddress,
    merchantUrl: { success: RETURN_URL, failure: RETURN_URL, cancel: CART_URL },
  });
  res.json({ orderId: session.orderId, paymentUrl: session.paymentUrl });
});`,
  },
  {
    title: 'Read the outcome on the return page, then confirm it on the server',
    body: 'The return URL is a navigation, not a proof. Treat the order as paid only after your server reads it with orders.get.',
    file: 'ReturnPage.tsx',
    code: `import { useQasimhaReturn } from '@qasimha/react-sdk';

function ReturnPage() {
  const qasimha = useQasimhaReturn();
  //   → { result: { type: 'success', orderId, orderReferenceId }, relayedToOpener }
  // then GET /api/orders/:orderId on your server:
}

const order = await qasimha.orders.get(orderId);
const paid = order.status === 'Confirmed';`,
  },
];

// Developer documentation: always English and left-to-right, whatever the store's language.
export default function IntegrationPage() {
  return (
    <div className="page-integration" dir="ltr" lang="en">
      <h1>Integrating Qasimha in a React app</h1>
      <p className="muted">Every step below is what this demo store actually runs.</p>
      <div className="flow card">
        <span>Browser</span>
        <span className="arrow">→</span>
        <span>Store backend (secret key)</span>
        <span className="arrow">→</span>
        <span>Qasimha API</span>
        <span className="arrow">→</span>
        <span>Hosted checkout</span>
        <span className="arrow">→</span>
        <span>Return page + confirm</span>
      </div>
      {STEPS.map((step, index) => (
        <section key={step.title} className="card step">
          <div className="head">
            <span className="num">{index + 1}</span>
            <div>
              <h2>{step.title}</h2>
              <p className="muted">{step.body}</p>
            </div>
          </div>
          <div className="file">{step.file}</div>
          <pre className="code">{step.code}</pre>
        </section>
      ))}
    </div>
  );
}
