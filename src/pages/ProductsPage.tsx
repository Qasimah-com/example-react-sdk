import { QasimhaAmount, QasimhaWidget } from '@qasimha/react-sdk';
import { Link } from 'react-router';
import { useLanguage } from '../language';
import { useStore } from '../store';
import { ProductArt } from './ProductArt';
import './pages.css';

export default function ProductsPage() {
  const i18n = useLanguage();
  const store = useStore();
  return (
    <div className="page-products">
      <h1>{i18n.t('اشترِ الآن وقسّمها على دفعات', 'Buy now, split it into instalments')}</h1>
      <p className="muted">
        {i18n.t('سطر التقسيط تحت كل سعر هو ودجت قسّمها', 'The instalment line under each price is the Qasimha widget')}{' '}
        <code dir="ltr">&lt;QasimhaWidget type="summary" inlineType=&#123;1&#125; /&gt;</code>
      </p>
      <div className="grid">
        {store.products.map((product) => (
          <article key={product.id} className="card item">
            <Link to={`/product/${product.id}`}>
              <ProductArt image={product.image} />
            </Link>
            <Link className="name" to={`/product/${product.id}`}>
              {product.name[i18n.lang]}
            </Link>
            <div className="price">
              <QasimhaAmount amount={product.price} />
            </div>
            <QasimhaWidget type="summary" inlineType={1} amount={product.price} />
            <button type="button" className="btn" onClick={() => store.add(product.id)}>
              {i18n.t('أضف إلى السلة', 'Add to cart')}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
