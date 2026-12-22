import { useEffect, useRef, type RefObject } from "react";

export interface UseDismissableLayerOptions {
  /** Whether the layer is open and listening. Default: true. */
  enabled?: boolean;
  /** Called when the layer should close (Escape or pointer down outside). */
  onDismiss: () => void;
  /** Called first on Escape; call `event.preventDefault()` to keep the layer open. */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /** Called first on pointer down outside; call `event.preventDefault()` to keep it open. */
  onPointerDownOutside?: (event: PointerEvent) => void;
}

// Open layers, oldest first. Only the last one reacts, so Escape or a click outside closes
// a nested layer (a menu inside a dialog) without also closing the one underneath.
const layers: symbol[] = [];

/**
 * Closes a floating layer on Escape or on a pointer down outside of it.
 *
 * - Only the topmost open layer reacts.
 * - Listeners are added in an effect, so this is safe to render on the server. The pointer down
 *   that opened the layer already happened before the effect runs and is not seen.
 * - Callbacks can change on every render without re-subscribing.
 */
export function useDismissableLayer(
  ref: RefObject<HTMLElement | null>,
  { enabled = true, onDismiss, onEscapeKeyDown, onPointerDownOutside }: UseDismissableLayerOptions,
) {
  const latest = useRef({ onDismiss, onEscapeKeyDown, onPointerDownOutside });
  useEffect(() => {
    latest.current = { onDismiss, onEscapeKeyDown, onPointerDownOutside };
  });

  useEffect(() => {
    if (!enabled) return;

    const id = Symbol("dismissable-layer");
    layers.push(id);
    const isTopmost = () => layers[layers.length - 1] === id;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !isTopmost()) return;
      latest.current.onEscapeKeyDown?.(event);
      if (!event.defaultPrevented) latest.current.onDismiss();
    };

    const onPointerDown = (event: PointerEvent) => {
      const node = ref.current;
      if (!isTopmost() || !node || node.contains(event.target as Node)) return;
      latest.current.onPointerDownOutside?.(event);
      if (!event.defaultPrevented) latest.current.onDismiss();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      layers.splice(layers.indexOf(id), 1);
    };
  }, [enabled, ref]);
}
