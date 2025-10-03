export default function useTimeDelta(oldTime: string) {
  const t1 = new Date(oldTime).getTime();
  const t2 = Date.now();
  const deltaMs = Math.abs(t2 - t1);

  return {
    minutes: deltaMs / (1000 * 60),
    hours: deltaMs / (1000 * 60 * 60),
    days: deltaMs / (1000 * 60 * 60 * 24),
  };
}
