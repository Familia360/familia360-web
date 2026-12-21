import React from 'react';
import ReactDOM from 'react-dom/client';
import LandingPage from '../features/landing-page/LandingPage';
import { EmailVerificationPage } from '../features/email-verification/EmailVerificationPage';
import '../features/landing-page/landing-page.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element was not found.');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    {location.pathname === '/verify-email' ? <EmailVerificationPage /> : <LandingPage />}
  </React.StrictMode>,
);