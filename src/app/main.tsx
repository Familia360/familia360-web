import React from 'react';
import ReactDOM from 'react-dom/client';
import LandingPage from '../features/landing-page/LandingPage';
import { EmailVerificationPage } from '../features/email-verification/EmailVerificationPage';
import { InvitationPage } from '../features/invitations/InvitationPage';
import { captureInvitation } from '../features/invitations/invitationToken';
import '../features/landing-page/landing-page.css';

const rootElement = document.getElementById('root');
const invitationToken = location.pathname === '/invite' ? captureInvitation() : '';

if (!rootElement) {
  throw new Error('Root element was not found.');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    {location.pathname === '/verify-email' ? <EmailVerificationPage /> : location.pathname === '/invite' ? <InvitationPage token={invitationToken} /> : <LandingPage />}
  </React.StrictMode>,
);