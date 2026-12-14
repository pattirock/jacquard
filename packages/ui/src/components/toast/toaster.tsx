"use client";
// Client component: renders the toasts from the store, with timers and swipe.
// Built on Radix Toast as a temporary base (docs/adr/003-radix-temporary-base.md).

import * as ToastPrimitive from "@radix-ui/react-toast";
import { useEffect, useSyncExternalStore } from "react";

import { cn } from "../../lib/cn.js";
import { CloseIcon } from "../../lib/icons.js";
import { focusRing } from "../../lib/styles.js";
import { dismissToast, getServerToasts, getToasts, subscribeToToasts } from "./toast-store.js";

export interface ToasterProps {
  /**
   * Name of the notifications region. `{hotkey}` is replaced with the keyboard
   * shortcut that focuses it (F8). Defaults to `"Notifications ({hotkey})"`.
   */
  regionLabel?: string;
  /**
   * @deprecated Since 0.2.0. Use `regionLabel` instead: `label` was easy to confuse
   * with `toastLabel`. It will be removed in 0.3.0.
   */
  label?: string;
  /** Word announced before each toast's content by screen readers. */
  toastLabel?: string;
  /** Accessible label of each toast's close button. */
  dismissLabel?: string;
}

/**
 * Mount once, near the root of the app. Then call `toast({ title })` from any
 * client-side event handler. F8 moves focus to the notifications region.
 */
export function Toaster({
  regionLabel,
  label,
  toastLabel = "Notification",
  dismissLabel = "Dismiss",
}: ToasterProps) {
  const toasts = useSyncExternalStore(subscribeToToasts, getToasts, getServerToasts);
  const usesDeprecatedLabel = label !== undefined;

  useEffect(() => {
    if (usesDeprecatedLabel) warnDeprecatedLabel();
  }, [usesDeprecatedLabel]);

  return (
    // Radix: Provider's label names each toast; Viewport's label names the region.
    <ToastPrimitive.Provider label={toastLabel} swipeDirection="right">
      {toasts.map((item) => (
        <ToastPrimitive.Root
          key={item.id}
          type={item.variant === "danger" ? "foreground" : "background"}
          duration={item.duration ?? 5000}
          onOpenChange={(open) => {
            if (!open) dismissToast(item.id);
          }}
          className={cn(
            "relative flex flex-col gap-1 rounded-control border bg-surface p-4 pr-12 text-fg shadow-lg",
            item.variant === "danger" ? "border-danger" : "border-border",
          )}
        >
          <ToastPrimitive.Title className="text-sm font-semibold">
            {item.title}
          </ToastPrimitive.Title>
          {item.description ? (
            <ToastPrimitive.Description className="text-sm text-fg-muted">
              {item.description}
            </ToastPrimitive.Description>
          ) : null}
          <ToastPrimitive.Close
            aria-label={dismissLabel}
            className={cn(
              "absolute top-3 right-3 inline-flex size-7 items-center justify-center rounded-control",
              "text-fg-muted hover:bg-surface-muted hover:text-fg",
              focusRing,
            )}
          >
            <CloseIcon />
          </ToastPrimitive.Close>
        </ToastPrimitive.Root>
      ))}
      <ToastPrimitive.Viewport
        label={regionLabel ?? label ?? "Notifications ({hotkey})"}
        className="fixed right-0 bottom-0 z-50 flex w-full max-w-sm flex-col gap-2 p-4 outline-none"
      />
    </ToastPrimitive.Provider>
  );
}

let warnedDeprecatedLabel = false;

function warnDeprecatedLabel() {
  if (warnedDeprecatedLabel) return;
  warnedDeprecatedLabel = true;
  console.warn(
    "Toaster: the `label` prop is deprecated and will be removed in @pmateos/ui 0.3.0. " +
      "Use `regionLabel` instead.",
  );
}
