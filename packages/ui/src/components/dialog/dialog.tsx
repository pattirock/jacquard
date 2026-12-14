"use client";
// Client component: open state, focus trapping and Escape handling.
// Built on Radix Dialog as a temporary base (docs/adr/003-radix-temporary-base.md);
// the public API below is Jacquard's own and does not expose Radix types.

import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { ReactElement, ReactNode } from "react";

import { cn } from "../../lib/cn.js";
import { CloseIcon } from "../../lib/icons.js";
import { focusRing } from "../../lib/styles.js";

export interface DialogProps {
  /** Controlled open state. Use together with `onOpenChange`. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the dialog asks to open or close (trigger, Escape, close button, overlay). */
  onOpenChange?: (open: boolean) => void;
  /** Element that opens the dialog, usually a Button. Focus returns to it on close. */
  trigger?: ReactElement;
  /** Required: names the dialog for screen readers. */
  title: ReactNode;
  /** Optional: announced after the title. */
  description?: ReactNode;
  /** Dialog body. */
  children?: ReactNode;
  /** Actions, aligned to the end. Wrap a button in `DialogClose` to close on click. */
  footer?: ReactNode;
  /** Accessible label of the corner close button. */
  closeLabel?: string;
  /** Classes for the dialog panel. */
  className?: string;
}

/**
 * Modal dialog. While open, focus is trapped inside, the rest of the page is
 * hidden from assistive technology, Escape closes it, and focus returns to the
 * trigger on close.
 *
 * Note: it renders in a portal at the end of <body>, so it takes its theme
 * from `data-mode` on <html>, not from a nested themed section.
 */
export function Dialog({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  closeLabel = "Close",
  className,
}: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger ? <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger> : null}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-scrim" />
        <DialogPrimitive.Content
          // Without a description, tell Radix there is intentionally none.
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed top-1/2 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col gap-4",
            "rounded-control border border-border bg-surface p-6 text-fg shadow-lg focus:outline-none",
            className,
          )}
        >
          <div className="flex flex-col gap-1.5 pr-8">
            <DialogPrimitive.Title className="text-lg font-semibold">{title}</DialogPrimitive.Title>
            {description ? (
              <DialogPrimitive.Description className="text-sm text-fg-muted">
                {description}
              </DialogPrimitive.Description>
            ) : null}
          </div>
          {children}
          {footer ? <div className="flex flex-wrap justify-end gap-2">{footer}</div> : null}
          <DialogPrimitive.Close
            aria-label={closeLabel}
            className={cn(
              "absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-control",
              "text-fg-muted hover:bg-surface-muted hover:text-fg",
              focusRing,
            )}
          >
            <CloseIcon />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export interface DialogCloseProps {
  /** The element that closes the dialog when clicked, usually a Button. */
  children: ReactElement;
}

/** Makes its child close the surrounding Dialog, e.g. a "Cancel" button in the footer. */
export function DialogClose({ children }: DialogCloseProps) {
  return <DialogPrimitive.Close asChild>{children}</DialogPrimitive.Close>;
}
