const storageKey = 'familia360.pendingInvitation';

export function getPendingInvitation() {
  try { return sessionStorage.getItem(storageKey) || ''; }
  catch { return ''; }
}

export function clearPendingInvitation() {
  try { sessionStorage.removeItem(storageKey); }
  catch {}
}

export function captureInvitation() {
  const params = new URLSearchParams(location.hash.slice(1) || location.search);
  if (!params.has('token')) return getPendingInvitation();
  const token = params.get('token') || '';
  try {
    if (token) sessionStorage.setItem(storageKey, token);
    else sessionStorage.removeItem(storageKey);
  } catch {}
  history.replaceState(null, '', '/invite');
  return token;
}