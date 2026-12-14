// A Server Component: no "use client" here. If @pmateos/ui ever shipped a broken
// client boundary or a hook in a shared component, `next build` would fail.
import {
  Button,
  Checkbox,
  Dialog,
  DialogClose,
  Field,
  Input,
  Select,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Tooltip,
} from "@pmateos/ui";

import { Counter, ToastDemo } from "./counter";
import { TeamTable, type TeamMember } from "./team-table";

// In a real app this would come from a database or an API, fetched on the server.
const team: TeamMember[] = [
  { id: "1", name: "Lucía", role: "Design System Engineer", location: "Madrid", since: 2021 },
  { id: "2", name: "Marc", role: "Product Designer", location: "Barcelona", since: 2019 },
  { id: "3", name: "Ana", role: "Accessibility Specialist", location: "Valencia", since: 2023 },
  { id: "4", name: "Diego", role: "Frontend Engineer", location: "Sevilla", since: 2020 },
];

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
        <h2 className="text-xl font-semibold">Form controls (Server Component)</h2>
        <p className="text-fg-muted">
          Field, Input and Textarea render on the server. Checkbox and Switch are client components
          (<code>&quot;use client&quot;</code>) used from this Server Component.
        </p>
        <form className="flex max-w-md flex-col gap-5">
          <Field label="Name" required>
            <Input name="name" autoComplete="name" />
          </Field>
          <Field
            label="Email"
            description="We only use it to reply to you."
            error="Enter a valid email address."
          >
            <Input name="email" type="email" defaultValue="not-an-email" />
          </Field>
          <Field label="Country" description="Native select: accessible on every platform.">
            <Select name="country" placeholder="Choose a country">
              <option value="es">Spain</option>
              <option value="pt">Portugal</option>
              <option value="fr">France</option>
            </Select>
          </Field>
          <Field label="Message">
            <Textarea name="message" placeholder="How can we help?" />
          </Field>
          <Field description="Weekly, no spam.">
            <Switch name="newsletter">Subscribe to the newsletter</Switch>
          </Field>
          <div className="flex flex-col gap-2">
            <Checkbox indeterminate>Select all topics</Checkbox>
            <Checkbox name="topics" value="tokens" defaultChecked>
              Design tokens
            </Checkbox>
            <Checkbox name="topics" value="a11y">
              Accessibility
            </Checkbox>
          </div>
          <div>
            <Button type="submit">Send</Button>
          </div>
        </form>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Overlays and navigation</h2>
        <p className="text-fg-muted">
          Client components built on Radix (temporarily), composed from this Server Component.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Dialog
            trigger={<Button variant="secondary">Open dialog</Button>}
            title="Delete project?"
            description="This removes the project and all its files. It cannot be undone."
            footer={
              <>
                <DialogClose>
                  <Button variant="ghost">Cancel</Button>
                </DialogClose>
                <DialogClose>
                  <Button>Delete</Button>
                </DialogClose>
              </>
            }
          />
          <Tooltip content="Copies the install command">
            <Button variant="ghost">Hover or focus me</Button>
          </Tooltip>
          <ToastDemo />
        </div>
        <Tabs defaultValue="tokens">
          <TabsList aria-label="Jacquard layers">
            <TabsTrigger value="tokens">Tokens</TabsTrigger>
            <TabsTrigger value="primitives">Primitives</TabsTrigger>
            <TabsTrigger value="ui">Components</TabsTrigger>
          </TabsList>
          <TabsContent value="tokens">Design tokens become --ds-* CSS variables.</TabsContent>
          <TabsContent value="primitives">Headless, accessible behaviour (Project 3).</TabsContent>
          <TabsContent value="ui">Styled React 19 components.</TabsContent>
        </Tabs>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Data table</h2>
        <p className="text-fg-muted">
          Imported from <code>@pmateos/ui/data-table</code>. Data comes from this Server Component;
          the columns live in a client component.
        </p>
        <TeamTable members={team} />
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
