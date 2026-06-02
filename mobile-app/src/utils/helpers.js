export const formatUGX = (amount) =>
  'UGX ' + Number(amount || 0).toLocaleString('en-UG');

export const formatDate = (date) => {
  const d = new Date(date);
  return d.toLocaleDateString('en-UG', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

export const formatShortDate = (date) => {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now - d;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1)   return 'Just now';
  if (diffMins < 60)  return `${diffMins}m ago`;
  if (diffMins < 1440) return `${Math.floor(diffMins/60)}h ago`;
  return d.toLocaleDateString('en-UG', { day: 'numeric', month: 'short' });
};

export const normalizePhone = (phone) => {
  const p = phone.trim().replace(/\s/g, '');
  if (p.startsWith('0') && p.length === 10) return '+256' + p.slice(1);
  return p;
};

export const getInitials = (name = '') =>
  name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
