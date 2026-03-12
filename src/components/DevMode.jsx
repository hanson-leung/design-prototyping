import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Bug } from 'lucide-react';

const DevModeContext = React.createContext({
  registerAction: () => () => {},
});

export const useDevMode = () => React.useContext(DevModeContext);

export function useDevAction(fn) {
  const { registerAction } = useDevMode();
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => {
    return registerAction(() => fnRef.current());
  }, [registerAction]);
}

export function DevModeProvider({ children }) {
  const [actions, setActions] = useState([]);

  const registerAction = useCallback((fn) => {
    const id = Math.random().toString(36).slice(2);
    setActions((prev) => [...prev, { id, fn }]);
    return () => setActions((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const fireAll = useCallback(() => {
    actions.forEach((a) => a.fn());
  }, [actions]);

  useEffect(() => {
    const handler = (e) => {
      if (e.metaKey && e.shiftKey && e.key === 'd') {
        e.preventDefault();
        fireAll();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [fireAll]);

  return (
    <DevModeContext.Provider value={{ registerAction }}>
      {children}
      <DevModeButton onFire={fireAll} hasActions={actions.length > 0} />
    </DevModeContext.Provider>
  );
}

function DevModeButton({ onFire, hasActions }) {
  const [pos, setPos] = useState({ x: 20, y: window.innerHeight - 80 });
  const [flash, setFlash] = useState(false);
  const dragging = useRef(false);
  const offset = useRef({ x: 0, y: 0 });
  const moved = useRef(false);

  const onMouseDown = useCallback((e) => {
    dragging.current = true;
    moved.current = false;
    offset.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    e.preventDefault();
  }, [pos]);

  useEffect(() => {
    const onMouseMove = (e) => {
      if (!dragging.current) return;
      moved.current = true;
      setPos({
        x: Math.max(0, Math.min(window.innerWidth - 56, e.clientX - offset.current.x)),
        y: Math.max(0, Math.min(window.innerHeight - 56, e.clientY - offset.current.y)),
      });
    };
    const onMouseUp = () => { dragging.current = false; };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const handleClick = () => {
    if (!moved.current && hasActions) {
      onFire();
      setFlash(true);
      setTimeout(() => setFlash(false), 400);
    }
  };

  return (
    <div
      onMouseDown={onMouseDown}
      onClick={handleClick}
      style={{ left: pos.x, top: pos.y }}
      className={`fixed z-[9999] flex h-12 w-12 cursor-grab items-center justify-center rounded-full shadow-lg transition-all select-none active:cursor-grabbing ${
        flash
          ? 'bg-emerald-500 text-white shadow-emerald-500/30 scale-110'
          : hasActions
          ? 'bg-amber-500 text-white shadow-amber-500/30 hover:scale-105'
          : 'bg-foreground/60 text-background/60 shadow-foreground/10'
      }`}
      title="Dev Fill (⌘⇧D)"
    >
      <Bug className="h-5 w-5 pointer-events-none" />
    </div>
  );
}
