export function errorMessage(err) {
  const msg = err.response?.data?.message;
  if (Array.isArray(msg)) return msg.join('. ');
  if (msg) return msg;
  if (err.response?.status === 401) return 'Please log in again.';
  if (err.response?.status === 429) return 'Too many attempts. Wait a minute.';
  return 'Something went wrong. Is the API running?';
}
