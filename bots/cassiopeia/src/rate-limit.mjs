export function limitPerMinute(max) {
  let until = 0;
  let count = 0;
  return () => {
    const now = Date.now();
    if (now >= until) {
      until = now + 60_000;
      count = 0;
    }
    if (count < max) {
      count++;
      return 0;
    }
    return Math.ceil((until - now) / 1000);
  };
}
