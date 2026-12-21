"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export interface PortalProps {
  children: ReactNode;
  /** Where to render. Defaults to `document.body`. */
  container?: Element | null | undefined;
}

/**
 * Renders its children in another part of the DOM (by default at the end of `<body>`).
 *
 * It renders nothing on the server and on the first client render, then mounts in an effect, so
 * server and client HTML always match (primitives ADR-003).
 */
export function Portal({ children, container }: PortalProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;
  const target = container ?? document.body;
  return createPortal(children, target);
}
