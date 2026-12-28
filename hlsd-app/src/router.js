import { useEffect, useState } from 'react';

const DESIGN_ROUTE = /^#\/designs\/([0-9a-f-]{36})$/i;

function parseRoute(hash) {
  const match = DESIGN_ROUTE.exec(hash);
  return match ? { name: 'editor', designId: match[1] } : { name: 'designs' };
}

export function navigate(path) {
  window.location.hash = path;
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
