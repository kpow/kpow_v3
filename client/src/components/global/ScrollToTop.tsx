import { useEffect, useRef } from 'react';
import { useLocation } from 'wouter';

// /glizzy <-> /glizzy/try is a sheet opening over the same page: keep the scroll.
const sheetPair = (a: string, b: string) =>
  [a, b].every((p) => p === '/glizzy' || p === '/glizzy/try') && a !== b;

export function ScrollToTop() {
  const [location] = useLocation();
  const prev = useRef(location);

  useEffect(() => {
    if (!sheetPair(prev.current, location)) window.scrollTo(0, 0);
    prev.current = location;
  }, [location]);

  return null;
}
