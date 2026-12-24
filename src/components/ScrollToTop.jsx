import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// Open pages at the top. Back/forward (POP) keeps the browser's own scroll position.
export default function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (navigationType !== 'POP' && !location.state?.keepScroll) {
      window.scrollTo(0, 0);
    }
  }, [location, navigationType]);

  return null;
}
