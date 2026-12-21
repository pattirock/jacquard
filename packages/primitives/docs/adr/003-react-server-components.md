# primitives ADR-003 · React Server Components compatibility

|             |                       |
| ----------- | --------------------- |
| **Status**  | Proposed              |
| **Date**    | 2026-12-21            |
| **Package** | `@pmateos/primitives` |

## Context

ui ADR-002 sets the rules for `@pmateos/ui`: `"use client"` only where needed, one compiled file
per module so directives survive, and `check:dist` plus the Next.js playground to prove it.
`@pmateos/primitives` has to follow the same rules, and it raises a new problem: `@pmateos/ui`
will import it.

Today `Button` is a Server Component that uses `Slot` from Radix for `asChild`. `Label`, `Input`
and the other static components are server-renderable too. If our own `Slot`, or any shared
module it touches, carried a `"use client"` directive or used a hook, `Button` would become a
client component and drag every static page that uses it into the client bundle. Likewise, a
single shared barrel with the directive would turn every primitive into client code.

Facts about React that shape the decision:

- A module is a client boundary only if it starts with `"use client"`; everything it imports
  joins the client bundle.
- Hooks, context and event handlers are not allowed in Server Components. `cloneElement`,
  `Children` and plain functions are.
- `children` passed from a Server Component into a client component stay server-rendered. This
  is what lets `Tabs.Content` hold static, server-rendered markup.
- Exports of a client module can be rendered from the server but cannot be called as functions
  there, so non-component helpers must not live in client modules.

## Decision

1. **`Slot` is server-safe.** It is a plain function: no hooks, no context, no state, no
   `"use client"`. It merges props with `cloneElement` and composes refs with an ordinary
   function (in React 19 `ref` is a regular prop and ref callbacks may return a cleanup). This
   keeps `Button asChild` a Server Component.
2. **Every part that reads context or uses state, effects or browser APIs starts with
   `"use client"`.** In practice that is all parts of Tabs, Dialog, Menu and Combobox, including
   `Title`, `Description`, `Portal` and `Content`, because they read ids or open state from the
   `Root`'s context. The directive goes in each part's file, not in a barrel.
3. **Barrels carry no directive.** Each subpath entry (`./tabs`, `./dialog`…) only re-exports
   named parts and types. This keeps a Server Component from importing a client reference through
   a file that mixes server and client exports.
4. **Isolation per primitive.** Subpath exports (primitives-001) and no top-level barrel with
   side effects mean importing `tabs` never pulls `dialog` or `combobox`. `"sideEffects": false`
   stays.
5. **Shared internals are split by kind.**
   - Pure helpers (`composeRefs`, prop merging, key tables) have no directive and no React hooks,
     so the server-safe `Slot` can use them.
   - Hooks (`useControllableState`, roving focus, typeahead, dismissable layer) have no directive
     either: they are only imported from client modules, and importing one from a Server
     Component fails the build, which is the correct failure.
6. **Server rendering must not touch the browser.** No `window`/`document` access while a module
   loads or renders; browser APIs only inside effects and event handlers. Ids come from
   `useId`, never from counters. `Portal` renders nothing until mounted. A Dialog that starts
   open (`defaultOpen`) therefore appears after hydration, not in the server HTML; this is
   documented as a known limit.
7. **Children stay server-rendered.** Documentation and a playground page show a Server
   Component passing static content into `Tabs.Content` and `Dialog.Content`, so consumers know
   that only the interactive shell is client code.

## Verification

- `scripts/check-client-directives.mjs` (already in the package) fails if a `"use client"` in
  `src/` is missing from `dist/`.
- A second check, `scripts/check-server-safe.mjs`, lists the modules that must stay server-safe
  (`slot`, `compose-refs`, prop merging) and fails if one has `"use client"` or imports a React
  hook, `createContext` or a client module. It is part of `check:dist`.
- `apps/playground` renders, from a Server Component, a `Button asChild`, and a `Tabs` and a
  `Dialog` with server-rendered children, and runs `next build`. This also proves that `ui`
  keeps its static components out of the client bundle after the swap.
- Unit tests of `Slot` run without a DOM-specific setup beyond rendering, and a test renders it
  with `react-dom/server` to confirm no client-only API is needed.

## Consequences

- `Button` stays a Server Component after Radix `Slot` is removed; this is an acceptance
  criterion of Phase 2.
- Every new part must declare its directive. Forgetting it is caught by the playground build
  (hooks in a Server Component) and by the checks above.
- Helpers cannot be exported from a part's file for server use. If one is needed on the server it
  goes in a server-safe module and is covered by `check-server-safe`.
- Dialogs and menus that start open do not appear in the server HTML. This avoids hydration
  mismatches with portals and costs nothing for the usual case of opening on interaction.

## Revisit when

- React or Next.js change how client references or `cloneElement` behave on the server.
- A primitive needs server-rendered output while open (for example, a no-JavaScript Dialog);
  that would need a separate design.
