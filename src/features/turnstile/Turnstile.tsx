import { useEffect, useRef, useState } from 'react';

type TurnstileAPI = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};

declare global { interface Window { turnstile?: TurnstileAPI } }

let scriptPromise: Promise<void> | undefined;

function loadScript() {
  if (window.turnstile) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    const timer = window.setTimeout(() => { script.remove(); scriptPromise = undefined; reject(new Error('Turnstile timed out')); }, 10000);
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = () => { window.clearTimeout(timer); resolve(); };
    script.onerror = () => { window.clearTimeout(timer); script.remove(); scriptPromise = undefined; reject(new Error('Turnstile unavailable')); };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export function Turnstile({ action, onToken }: { action: 'register' | 'resend'; onToken: (token: string) => void }) {
  const element = useRef<HTMLDivElement>(null);
  const callback = useRef(onToken);
  callback.current = onToken;
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let widget: string | undefined;
    callback.current('');
    setError(false);
    async function init() {
      try {
        const [response] = await Promise.all([fetch('/api/auth/turnstile-config'), loadScript()]);
        if (!response.ok) throw new Error('Turnstile unavailable');
        const data: { siteKey?: string } = await response.json();
        if (!data.siteKey || !window.turnstile || !element.current) throw new Error('Turnstile unavailable');
        if (!active) return;
        widget = window.turnstile.render(element.current, {
          sitekey: data.siteKey, action, theme: 'light',
          callback: (token: string) => { if (active) { setError(false); callback.current(token); } },
          'expired-callback': () => { if (active) callback.current(''); },
          'error-callback': () => { if (active) { callback.current(''); setError(true); } },
        });
      } catch { if (active) setError(true); }
    }
    void init();
    return () => { active = false; if (widget && window.turnstile) window.turnstile.remove(widget); };
  }, [action, attempt]);

  return <div className="turnstile-challenge"><div ref={element} />{error && <p role="alert">Não foi possível carregar a verificação de segurança. <button type="button" className="button plain" onClick={() => setAttempt(value => value + 1)}>Tentar novamente</button></p>}</div>;
}