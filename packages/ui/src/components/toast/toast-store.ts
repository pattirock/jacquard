// A tiny external store so that `toast()` can be called from any event handler,
// without context or hooks. <Toaster /> subscribes to it with useSyncExternalStore.
import type { ReactNode } from "react";

export type ToastVariant = "default" | "danger";

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  /** `danger` is announced assertively; `default` waits for the user to be idle. */
  variant?: ToastVariant;
  /** Milliseconds before it closes on its own. Defaults to 5000. */
  duration?: number;
}

export interface ToastRecord extends ToastOptions {
  id: number;
}

let toasts: readonly ToastRecord[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const noToasts: readonly ToastRecord[] = [];

function emit() {
  for (const listener of listeners) listener();
}

/** Shows a toast and returns its id. Requires a <Toaster /> mounted somewhere in the app. */
export function toast(options: ToastOptions): number {
  const id = nextId++;
  toasts = [...toasts, { ...options, id }];
  emit();
  return id;
}

/** Closes a toast by id. */
export function dismissToast(id: number): void {
  const next = toasts.filter((item) => item.id !== id);
  if (next.length === toasts.length) return;
  toasts = next;
  emit();
}

export function subscribeToToasts(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getToasts(): readonly ToastRecord[] {
  return toasts;
}

/** Toasts only exist in the browser; the server always renders none. */
export function getServerToasts(): readonly ToastRecord[] {
  return noToasts;
}

/** Test helper: removes every toast. Not part of the public API. */
export function clearToasts(): void {
  toasts = [];
  emit();
}
