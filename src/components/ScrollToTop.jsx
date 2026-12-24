import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// Open pages at the top, or at the section named in state.scrollTo.
// Back/forward (POP) keeps the browser's own scroll position.
export default function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (navigationType === 'POP') return;
    const section = document.getElementById(location.state?.scrollTo ?? '');
    if (section) {
      section.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [location, navigationType]);

  return null;
}
