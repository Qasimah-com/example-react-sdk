import { QasimhaProvider, type QasimhaConfig } from '@qasimha/react-sdk';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './App';
import { savedLanguage } from './language';
import { StoreProvider } from './store';
import './styles.css';

// The SDK configuration comes from the store's own backend, which owns the keys and the return
// URLs. Only the publishable key ever reaches the browser.
async function loadConfig(): Promise<QasimhaConfig> {
  const response = await fetch('/api/qasimha/config', { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`GET /api/qasimha/config failed: ${response.status}`);
  const config = (await response.json()) as QasimhaConfig;
  return { ...config, language: savedLanguage() ?? config.language };
}

function Root() {
  const [error, setError] = useState<unknown>(null);
  const en = savedLanguage() === 'en';
  const failed = (
    <main className="container page" dir={en ? 'ltr' : 'rtl'}>
      <div className="banner banner-err" role="alert">
        {en ? 'The store could not load its Qasimha configuration.' : 'تعذّر تحميل إعدادات قسّمها للمتجر.'}{' '}
        <code dir="ltr">{error instanceof Error ? error.message : String(error)}</code>
      </div>
    </main>
  );
  return (
    <QasimhaProvider loadConfig={loadConfig} onError={setError} fallback={error ? failed : null}>
      <BrowserRouter>
        <StoreProvider>
          <App />
        </StoreProvider>
      </BrowserRouter>
    </QasimhaProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
