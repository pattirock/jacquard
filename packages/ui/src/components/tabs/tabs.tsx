"use client";
// Client component: selected tab state and roving keyboard focus.
// Built on Radix Tabs as a temporary base (docs/adr/003-radix-temporary-base.md).

import * as TabsPrimitive from "@radix-ui/react-tabs";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn.js";
import { focusRing } from "../../lib/styles.js";

export interface TabsProps {
  /** Controlled selected tab. Use together with `onValueChange`. */
  value?: string;
  /** Initially selected tab when uncontrolled. */
  defaultValue?: string;
  /** Called with the value of the newly selected tab. */
  onValueChange?: (value: string) => void;
  /** Arrow keys follow the orientation: Left/Right or Up/Down. */
  orientation?: "horizontal" | "vertical";
  className?: string;
  children: ReactNode;
}

/**
 * Tabs follow the WAI-ARIA tabs pattern: Tab moves into the list and out to the
 * panel, arrow keys move between tabs (wrapping), Home/End jump to the ends, and
 * focusing a tab selects it.
 */
export function Tabs({
  value,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  className,
  children,
}: TabsProps) {
  return (
    <TabsPrimitive.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      orientation={orientation}
      className={cn("flex gap-4", orientation === "vertical" ? "flex-row" : "flex-col", className)}
    >
      {children}
    </TabsPrimitive.Root>
  );
}

export interface TabsListProps {
  /** Names the tab list when there is no visible heading for it. */
  "aria-label"?: string;
  className?: string;
  children: ReactNode;
}

export function TabsList({ className, children, ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List
      className={cn(
        "flex gap-1 border-border",
        "data-[orientation=horizontal]:border-b data-[orientation=vertical]:flex-col data-[orientation=vertical]:border-r",
        className,
      )}
      {...props}
    >
      {children}
    </TabsPrimitive.List>
  );
}

export interface TabsTriggerProps {
  /** Must match the `value` of its TabsContent. */
  value: string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export function TabsTrigger({ value, disabled, className, children }: TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger
      value={value}
      disabled={disabled}
      className={cn(
        "border-transparent px-3 py-2 text-sm font-medium text-fg-muted transition-colors hover:text-fg",
        "data-[orientation=horizontal]:-mb-px data-[orientation=horizontal]:border-b-2",
        "data-[orientation=vertical]:-mr-px data-[orientation=vertical]:border-r-2 data-[orientation=vertical]:text-left",
        "data-[state=active]:border-primary data-[state=active]:text-fg",
        "disabled:pointer-events-none disabled:opacity-50",
        focusRing,
        className,
      )}
    >
      {children}
    </TabsPrimitive.Trigger>
  );
}

export interface TabsContentProps {
  /** Must match the `value` of its TabsTrigger. */
  value: string;
  className?: string;
  children: ReactNode;
}

export function TabsContent({ value, className, children }: TabsContentProps) {
  return (
    <TabsPrimitive.Content value={value} className={cn(focusRing, className)}>
      {children}
    </TabsPrimitive.Content>
  );
}
