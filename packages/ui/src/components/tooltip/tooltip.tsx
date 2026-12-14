"use client";
// Client component: hover/focus state and positioning.
// Built on Radix Tooltip as a temporary base (docs/adr/003-radix-temporary-base.md).

import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import type { ReactElement, ReactNode } from "react";

export interface TooltipProps {
  /** Short supplementary text. Never put essential information only in a tooltip. */
  content: ReactNode;
  /** The trigger. It must be focusable (a Button, a link…) so keyboard users can reach it. */
  children: ReactElement;
  /** Preferred side; it flips automatically when there is no room. */
  side?: "top" | "right" | "bottom" | "left";
  /** Milliseconds before showing on hover. Focus shows it immediately. */
  delayDuration?: number;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the tooltip opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

/**
 * Shows a short label on hover and keyboard focus; Escape hides it. The content
 * is linked to the trigger with aria-describedby while open.
 */
export function Tooltip({
  content,
  children,
  side = "top",
  delayDuration = 300,
  open,
  defaultOpen,
  onOpenChange,
}: TooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            sideOffset={6}
            // Inverted colours (fg/surface) keep contrast in light and dark mode.
            className="z-50 max-w-xs rounded-control bg-fg px-2 py-1 text-xs text-surface"
          >
            {content}
            <TooltipPrimitive.Arrow className="fill-fg" />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
