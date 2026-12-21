# primitives ADR-001 · API style: compound components with context and our own Slot

|             |                       |
| ----------- | --------------------- |
| **Status**  | Proposed              |
| **Date**    | 2026-12-21            |
| **Package** | `@pmateos/primitives` |

## Context

`@pmateos/primitives` must offer Tabs, Dialog, Menu and Combobox without styles. Two API shapes are
common for headless libraries:

- **Compound components with context** (Radix, Ark, Base UI): `Tabs.Root`, `Tabs.List`,
  `Tabs.Trigger`, `Tabs.Content`. The library renders the elements, wires ids and ARIA, and shares
  state through context.
- **Hooks that return props** (React Aria hooks, Downshift, Headless-style `useTabs`): the consumer
  renders every element and spreads the returned props on it.

Constraints from the project plan and earlier ADRs:

1. The `@pmateos/ui` wrappers replace Radix one by one, and their existing tests must pass
   unchanged (ui ADR-003). The closer the new API is to what the wrappers already use, the more
   mechanical each swap is.
2. `Button asChild` needs a `Slot`. Today it comes from `@radix-ui/react-slot`, and removing that
   dependency is part of the project.
3. Components must work in React Server Components (ui ADR-002). Only modules that need state,
   effects or context carry `"use client"`.
4. Accessibility is the product. The API should make the correct ARIA wiring the default and the
   incorrect one hard to write.
5. No runtime dependencies: React is a peer.

## Options

|                                                                          | Compound components + `Slot`                           | Hooks returning props                                        |
| ------------------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------------ |
| Correct ARIA by default (`aria-controls`, `aria-labelledby`, ids, roles) | Yes: the library renders and links the parts           | Only if the consumer spreads every prop on the right element |
| Fit with the current `ui` wrappers                                       | Same shape as Radix: each wrapper keeps its structure  | Every wrapper is rewritten around hooks                      |
| Flexibility of markup                                                    | Good with `asChild`; limited for unusual structures    | Total                                                        |
| Server Components                                                        | Context needs `"use client"` on the parts that read it | The consumer's component becomes a client component          |
| Risk of misuse                                                           | Low: a part outside its `Root` throws a clear error    | High: forgetting one prop silently breaks a11y               |
| Testing the contract                                                     | Test through roles and keyboard once per primitive     | Same, plus tests for the prop objects                        |

## Decision

1. **Compound components with context are the public API.** Each primitive is a set of parts that
   share state through a private context created by `Root`. A part used outside its `Root` throws
   an error that names both (`Tabs.Trigger must be used inside Tabs.Root`).
2. **Parts are named exports of one subpath per primitive**, for example
   `import * as Tabs from "@pmateos/primitives/tabs"` giving `Tabs.Root`, `Tabs.List`,
   `Tabs.Trigger`, `Tabs.Content`. A namespace import of named exports, not an object with
   properties, so it works across the Server/Client boundary and tree-shakes per primitive. The
   final `exports` map is confirmed in primitives-003.
3. **We write our own `Slot` for `asChild`**, exported from `@pmateos/primitives/slot`. Every part
   that renders an element accepts `asChild`. With `asChild`, the part renders its only child and
   merges onto it:
   - props: the child's props and the part's props are merged; for the same prop the child wins,
     except `className` (joined) and `style` (merged, child wins per property);
   - event handlers: both run, child first; the part's handler is skipped if the child called
     `event.preventDefault()`;
   - refs: composed, never replaced;
   - `data-*` and `aria-*` attributes from the part are kept unless the child sets the same one.
     Rendering anything other than exactly one valid React element is an error in development.
4. **The state logic lives in internal hooks** (`useControllableState`, roving focus, dismissable
   layer, typeahead), used by the parts and tested on their own. They are not part of the public
   API in 0.x. If a real use case needs a hook, it is exported in a later minor version with its
   own tests; the decision to keep them private is reversible, publishing them is not.
5. **Controlled and uncontrolled state follow one convention** on every `Root`:
   `value` / `defaultValue` / `onValueChange` (`open` / `defaultOpen` / `onOpenChange` for
   overlays). Callbacks fire in both modes, as in native inputs.
6. **Styling is done by the consumer with data attributes**: `data-state`, `data-disabled`,
   `data-highlighted`, `data-orientation`. Parts accept `className` and `style` untouched and
   ship no CSS.
7. **Public types are ours.** Props interfaces are declared in this package (`TabsRootProps`…)
   and extend the matching `React.ComponentPropsWithoutRef` of the rendered element, with `ref`
   passed as a normal prop (React 19). No third-party type appears in the public API.

## Consequences

- Replacing a Radix wrapper in `ui` keeps its structure: it renames the imports and moves the
  styling classes, and the existing `ui` tests act as the contract.
- Parts that read context are client modules; `Slot` and any part without state can stay as
  Server Component compatible. primitives-003 lists them and `check:dist` verifies the
  directives.
- We take responsibility for a `Slot` with its own edge cases (fragments, conditional children,
  handlers, refs, strict mode). It gets its own test suite, and its behaviour is documented as
  above rather than "like Radix".
- Unusual markup that needs full control cannot be built from the parts alone. `asChild` covers
  most cases; anything else is a reason to export a hook later, not to weaken the parts.
- Choosing compound components over hooks gives up the "bring your own everything" flexibility of
  React Aria. That is acceptable: Jacquard's goal is correct, consistent components in `ui`, not a
  general-purpose headless toolkit.

## Revisit when

- Two or more `ui` components need markup the parts cannot express even with `asChild`.
- React ships a native primitive-composition mechanism that makes `Slot` unnecessary.
