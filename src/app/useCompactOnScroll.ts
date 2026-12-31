import { useEffect, useState } from 'react';

/** Movement needed before reacting, so small finger jitters do not flip the state. */
const THRESHOLD = 10;
const TOP_ZONE = 48;

/** True after scrolling down, false after scrolling up or near the top of the page. */
export function useCompactOnScroll(resetKey: string): boolean {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    setCompact(false);
    let anchor = window.scrollY;

    function handleScroll() {
      // Clamp to the real range: Safari reports positions outside it while bouncing.
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), Math.max(max, 0));
      if (y < TOP_ZONE) {
        anchor = y;
        setCompact(false);
      } else if (Math.abs(y - anchor) > THRESHOLD) {
        setCompact(y > anchor);
        anchor = y;
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [resetKey]);

  return compact;
}
