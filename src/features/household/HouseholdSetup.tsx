import { useState, type FormEvent } from 'react';
import { ArrowRight, House, Settings2, UsersRound } from 'lucide-react';
import './household.css';

export type Household = {
  id: string;
  name: string;
  ownerId: string;
  timezone: string;
  locale: string;
  currency: string;
  role: string;
  createdAt: string;
  updatedAt: string;
};

export function HouseholdSetup({ ownerName, onCreated }: { ownerName: string; onCreated: (household: Household) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') || '').trim();
    const timezone = String(form.get('timezone') || 'Europe/Lisbon');
    const locale = String(form.get('locale') || 'pt-PT');
    const currency = String(form.get('currency') || 'EUR');
    if (name.length < 2) { setError('Introduza um nome com pelo menos 2 caracteres.'); return; }
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/households', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, timezone, locale, currency }) });
      if (response.status === 409) { setError('Já pertence a uma família. Abra-a a partir do painel.'); return; }
      if (!response.ok) { setError('Não foi possível criar a família. Tente novamente.'); return; }
      onCreated(await response.json() as Household);
    } catch { setError('Verifique a ligação e tente novamente.'); }
    finally { setBusy(false); }
  }

  return <main className="household-onboarding">
    <section className="household-onboarding-card" aria-labelledby="household-title">
      <span className="household-onboarding-icon"><House size={30} /></span>
      <p className="household-eyebrow">PRIMEIRO PASSO</p>
      <h1 id="household-title">Crie a sua família</h1>
      <p className="household-onboarding-copy">Olá, {ownerName}. Crie o espaço partilhado que vai reunir todos na Familia360.</p>
      <form className="household-onboarding-form" onSubmit={submit}>
        <label>Nome da família<input name="name" placeholder="Ex.: Família Silva" maxLength={100} required /></label>
        <div className="household-form-row">
          <label>Fuso horário<select name="timezone" defaultValue="Europe/Lisbon"><option value="Europe/Lisbon">Lisboa / Porto</option><option value="Europe/Madrid">Madrid</option><option value="America/Sao_Paulo">São Paulo</option><option value="America/New_York">Nova York</option></select></label>
          <label>Idioma<select name="locale" defaultValue="pt-PT"><option value="pt-PT">Português (PT)</option><option value="pt-BR">Português (BR)</option><option value="en-GB">English (UK)</option><option value="en-US">English (US)</option></select></label>
        </div>
        <label>Moeda<select name="currency" defaultValue="EUR"><option value="EUR">Euro (€)</option><option value="BRL">Real (R$)</option><option value="GBP">Libra (£)</option><option value="USD">Dólar ($)</option></select></label>
        {error && <p role="alert" className="household-error">{error}</p>}
        <button type="submit" className="household-create-button" disabled={busy}>{busy ? 'A criar família...' : 'Criar família'}<ArrowRight size={17} /></button>
      </form>
      <div className="household-perks"><span><UsersRound size={18} />Fique como proprietário</span><span><Settings2 size={18} />Pode convidar depois</span></div>
    </section>
  </main>;
}
