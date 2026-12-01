import { QasimhaAmount, QasimhaWidget } from '@qasimha/react-sdk';
import { Link, useNavigate, useParams } from 'react-router';
import { useLanguage } from '../language';
import { useStore } from '../store';
import { ProductArt } from './ProductArt';
import './pages.css';

export default function ProductPage() {
  const { id } = useParams();
  const i18n = useLanguage();
  const store = useStore();
  const navigate = useNavigate();
  const product = store.products.find((p) => p.id === id);
  if (!product) return null;

  const buyNow = () => {
    store.add(product.id);
    void navigate('/checkout');
  };

  return (
    <div className="page-product">
      <Link to="/" className="back">
        {i18n.t('→ كل المنتجات', '← All products')}
      </Link>
      <div className="layout">
        <ProductArt image={product.image} large />
        <div className="info">
          <h1>{product.name[i18n.lang]}</h1>
          <p className="muted">{product.description[i18n.lang]}</p>
          <div className="price">
            <QasimhaAmount amount={product.price} />
          </div>
          <QasimhaWidget type="summary" inlineType={2} amount={product.price} />
          <p className="hint muted" dir="ltr">
            <code dir="ltr">&lt;QasimhaWidget type="summary" amount=&#123;{product.price.toFixed(2)}&#125; /&gt;</code>
          </p>
          <div className="actions">
            <button type="button" className="btn" onClick={() => store.add(product.id)}>
              {i18n.t('أضف إلى السلة', 'Add to cart')}
            </button>
            <button type="button" className="btn btn-ghost" onClick={buyNow}>
              {i18n.t('اشترِ الآن', 'Buy now')}
            </button>
          </div>
        </div>
      </div>
      <section className="faq">
        <QasimhaWidget type="faq" />
      </section>
    </div>
  );
}
