import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';

if (import.meta.env.DEV) void import('./locator');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
