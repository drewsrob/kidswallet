// state.ts – Zentraler App-State mit Event-Bus
import type { AppState } from '../domain/types.ts';

type Listener<K extends keyof AppState> = (value: AppState[K]) => void;
type Listeners = { [K in keyof AppState]?: Listener<K>[] };

const _state: AppState = {
  children: [],
  settings: { currency: '€' },
  adminAuthenticated: false,
};

const _listeners: Listeners = {};

/**
 * Aktuellen State (flache Kopie) zurückgeben
 */
export function getState(): AppState {
  return { ..._state };
}

/**
 * State aktualisieren und Subscriber benachrichtigen
 */
export function setState(partial: Partial<AppState>): void {
  Object.assign(_state, partial);
  for (const key of Object.keys(partial) as (keyof AppState)[]) {
    notify(key);
  }
}

function notify<K extends keyof AppState>(key: K): void {
  (_listeners[key] as Listener<K>[] | undefined)?.forEach(fn => fn(_state[key]));
}

/**
 * Auf State-Änderungen eines Keys reagieren
 * @returns Unsubscribe-Funktion
 */
export function subscribe<K extends keyof AppState>(key: K, fn: Listener<K>): () => void {
  const listeners = _listeners as Record<K, Listener<K>[]>;
  if (!listeners[key]) listeners[key] = [];
  listeners[key].push(fn);
  return () => {
    listeners[key] = listeners[key].filter(l => l !== fn);
  };
}
