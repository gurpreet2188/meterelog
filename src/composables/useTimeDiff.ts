export function useTimeDiff(time: string) {
  const now = new Date();
  const past = new Date(time);
  const diffMs = now.getTime() - past.getTime();

  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  return diffDays > 0
    ? `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
    : `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
}
