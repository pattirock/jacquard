// A Server Component: no "use client" here. If @pmateos/ui ever shipped a broken
// client boundary or a hook in a shared component, `next build` would fail.
import { Button } from "@pmateos/ui";

import { Counter } from "./counter";

const variants = ["primary", "secondary", "ghost"] as const;
const sizes = ["sm", "md", "lg"] as const;

function Showcase() {
  return (
    <div className="flex flex-col gap-4">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-3">
          {sizes.map((size) => (
            <Button key={size} variant={variant} size={size}>
              {variant} {size}
            </Button>
          ))}
          <Button variant={variant} disabled>
            disabled
          </Button>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 p-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">Jacquard playground</h1>
        <p className="text-fg-muted">
          Next.js 16 consuming the compiled <code>@pmateos/ui</code> package.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Rendered by a Server Component</h2>
        <Showcase />
        <div>
          <Button asChild variant="secondary">
            <a href="https://github.com/pattirock/jacquard">View on GitHub (asChild link)</a>
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Inside a Client Component</h2>
        <Counter />
      </section>

      <section
        data-mode="dark"
        className="flex flex-col gap-4 rounded-control bg-surface p-6 text-fg"
      >
        <h2 className="text-xl font-semibold">Dark mode via data-mode</h2>
        <p className="text-fg-muted">Same components, different token values.</p>
        <Showcase />
      </section>
    </main>
  );
}
