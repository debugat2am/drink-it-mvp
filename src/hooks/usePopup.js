import { useEffect, useRef } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea';

// Open popups, last opened on top. While any is open, one extra history entry
// exists so the Back button closes the popup instead of leaving the page.
const openPopups = [];
let syncTimer;
let isGoingBack = false;

const hasPopupEntry = () => window.history.state?.isPopup === true;

// Going back makes the browser restore the scroll position from when the popup
// opened, so the page behind must not move until that has finished.
const setPageScrollLocked = (isLocked) => document.body.classList.toggle('popup-open', isLocked);

function syncHistory() {
  if (isGoingBack) return;
  if (openPopups.length > 0 && !hasPopupEntry()) {
    // Keep the router's own state, so it still sees the same page
    window.history.pushState({ ...window.history.state, isPopup: true }, '');
  } else if (openPopups.length === 0 && hasPopupEntry()) {
    isGoingBack = true;
    window.history.back();
  } else if (openPopups.length === 0) {
    setPageScrollLocked(false);
  }
}

// Deferred, so closing one popup and opening another reuses the entry
function scheduleSync() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncHistory);
}

function keepFocusInside(event, container) {
  const items = [...container.querySelectorAll(FOCUSABLE)].filter((item) => item.getClientRects().length > 0);
  if (items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && (active === first || active === container)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

function handleKeyDown(event) {
  const popup = openPopups.at(-1);
  if (event.key === 'Escape') popup.close();
  if (event.key === 'Tab') keepFocusInside(event, popup.container);
}

function handlePopState() {
  if (isGoingBack) {
    // Our own step back has finished. A popup opened meanwhile stays open.
    isGoingBack = false;
    scheduleSync();
  } else if (openPopups.length > 0 && !hasPopupEntry()) {
    openPopups.at(-1).close();
    scheduleSync();
  }
}

window.addEventListener('popstate', handlePopState);

// Close on Esc and Back, and keep keyboard focus inside. Put the returned ref on
// the popup element, with tabIndex={-1}. When a close handler also navigates, use
// navigate(path, { replace: true }) so the page replaces the popup's history entry.
export function usePopup(isOpen, onClose) {
  const containerRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return undefined;

    const container = containerRef.current;
    const previousFocus = document.activeElement;
    const popup = { container, close: () => onCloseRef.current() };
    if (openPopups.length === 0) {
      window.addEventListener('keydown', handleKeyDown);
    }
    openPopups.push(popup);
    setPageScrollLocked(true);
    scheduleSync();
    (container.querySelector('[data-autofocus]') ?? container).focus({ preventScroll: true });

    return () => {
      openPopups.splice(openPopups.indexOf(popup), 1);
      if (openPopups.length === 0) {
        window.removeEventListener('keydown', handleKeyDown);
      }
      scheduleSync();
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return containerRef;
}
