import { useEffect } from 'react';

type Handler = (event: KeyboardEvent) => void;

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
    target.closest('[role="dialog"]') !== null
  );
}

/**
 * Binds single-key shortcuts, ignoring keystrokes typed into fields or dialogs.
 * Keys are matched lowercase; prefix with "mod+" for Ctrl/Cmd combinations.
 */
export function useKeyboardShortcuts(map: Record<string, Handler>, enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const mod = event.metaKey || event.ctrlKey;
      const combo = mod ? `mod+${key}` : key;
      const handler = map[combo];
      if (!handler) return;
      if (!mod && isTypingTarget(event.target)) return;
      event.preventDefault();
      handler(event);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [map, enabled]);
}
