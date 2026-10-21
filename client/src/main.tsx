import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { DailyProvider } from './context/DailyContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <DailyProvider>
        <App />
      </DailyProvider>
    </BrowserRouter>
  </StrictMode>,
);
