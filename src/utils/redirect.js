// Where to send a user right after signing in / registering.
export function resolveRedirect(user, from) {
  const isWorker = Boolean(user?.isWorker || user?.roles?.includes('worker'));
  const workerHome =
    user?.workerType === 'team'
      ? '/worker/team'
      : user?.workerType === 'freelancer'
      ? '/worker/freelancer'
      : '/become-worker';

  if (from && typeof from === 'string' && from.startsWith('/') && !from.startsWith('//')) {
    if (!from.startsWith('/worker/') || isWorker) return from;
  }
  return isWorker ? workerHome : '/my-requests';
}
