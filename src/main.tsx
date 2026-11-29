import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// @ts-ignore CSS side-effect imports are handled by the bundler.
import './index.css';
import { App } from './app/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
