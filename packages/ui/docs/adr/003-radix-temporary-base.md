# ui ADR-003 · Radix as a temporary base until @pmateos/primitives

|             |               |
| ----------- | ------------- |
| **Status**  | Accepted      |
| **Date**    | 2026-12-14    |
| **Package** | `@pmateos/ui` |

## Context

Phase 3 adds interactive components whose accessibility is hard to get right: a modal Dialog
(focus trap, inert background, Escape, focus return), Tooltip (hover/focus timing, positioning),
Tabs (roving tabindex, arrow keys) and Toast (live regions, timers, F8 hotkey).

Project 3 of the roadmap builds Jacquard's own headless primitives (`@pmateos/primitives`) for
exactly these patterns. Until then, `@pmateos/ui` needs a robust base, and the eventual switch must
not break consumers.

## Decision

1. **Use Radix primitives as a temporary implementation detail** for Dialog, Tooltip, Tabs and
   Toast (plus `Slot` for `Button asChild`).
2. **Jacquard owns the public API.** Every exported component declares its own prop types
   (`DialogProps`, `TabsProps`…). No Radix type, component or prop (`asChild`, `forceMount`…) is
   re-exported. Swapping the implementation must not change a consumer's code.
3. **Radix is confined to wrapper files**, enforced by ESLint (`no-restricted-imports` in
   `packages/ui/eslint.config.js`):

   | Wrapper                          | Radix package             |
   | -------------------------------- | ------------------------- |
   | `components/button/button.tsx`   | `@radix-ui/react-slot`    |
   | `components/dialog/dialog.tsx`   | `@radix-ui/react-dialog`  |
   | `components/tabs/tabs.tsx`       | `@radix-ui/react-tabs`    |
   | `components/toast/toaster.tsx`   | `@radix-ui/react-toast`   |
   | `components/tooltip/tooltip.tsx` | `@radix-ui/react-tooltip` |

4. **Select is a native `<select>`, not a Radix Select.** Native selects are accessible on every
   platform (including mobile pickers), work in forms without JavaScript and render as Server
   Components. A custom listbox brings real value only with filtering, which is the Combobox of
   Project 3.

## Replacement plan

| Component        | Replaced by                         | When                                                           |
| ---------------- | ----------------------------------- | -------------------------------------------------------------- |
| Dialog           | `@pmateos/primitives` Dialog        | Project 3                                                      |
| Tabs             | `@pmateos/primitives` Tabs          | Project 3                                                      |
| Tooltip, Toast   | Re-evaluated after Project 3        | Later: keeping Radix is acceptable if the API stays Jacquard's |
| Button `asChild` | Own `Slot` in `@pmateos/primitives` | Project 3                                                      |

Each replacement: rewrite the wrapper file on top of the new primitive, keep the existing tests
(they test behaviour through roles and keyboard, not Radix internals) and remove the file from the
ESLint allow-list.

## Consequences

- The tests are the contract: they use roles, names, keyboard and focus, so they must pass
  unchanged after a replacement. That is the acceptance criterion for Project 3.
- Overlays render in a portal at the end of `<body>`: they take their theme from `data-mode` on
  `<html>`, not from a nested themed section.
- jsdom lacks APIs Radix uses (ResizeObserver, pointer capture); `src/test-utils/setup.ts` stubs
  them for tests only.
- Radix adds bundle weight to consumers of these components; per-file ESM output keeps it out of
  apps that do not import them.
