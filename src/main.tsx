import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ToastProvider } from '@/hooks/use-toast';
import { ThemeProvider } from '@/hooks/use-theme';
import { PlannerProvider } from '@/store/planner-context';
import './index.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <PlannerProvider>
          <App />
        </PlannerProvider>
      </ToastProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
