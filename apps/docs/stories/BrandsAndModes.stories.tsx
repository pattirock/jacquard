import { Button, Checkbox, Field, Input, Switch } from "@pmateos/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const brands = ["jacquard", "calico"] as const;
const modes = ["light", "dark", "high-contrast"] as const;

/**
 * The same components in every brand and mode. Each cell sets data-brand and data-mode
 * on a wrapper, so this story ignores the toolbar: it is the side-by-side check that only
 * the variables change, never the components.
 */
const meta = {
  title: "Theming/Brands and modes",
  parameters: { layout: "fullscreen" },
  // Sets its own brands and modes, so the visual suite runs it once, not in every combination.
  tags: ["single-theme"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

function Sample({ brand, mode }: { brand: string; mode: string }) {
  const id = `${brand}-${mode}`;
  return (
    <section
      data-brand={brand}
      data-mode={mode}
      aria-labelledby={`${id}-title`}
      className="flex flex-col gap-4 bg-surface p-5 font-sans text-fg"
    >
      <h2 id={`${id}-title`} className="text-base font-semibold">
        {brand} · {mode}
      </h2>
      <div className="flex flex-wrap gap-2">
        <Button>Save</Button>
        <Button variant="secondary">Cancel</Button>
      </div>
      <Field label="Email" error="Enter a valid email address.">
        <Input id={`${id}-email`} type="email" defaultValue="not-an-email" />
      </Field>
      <Checkbox defaultChecked>Remember me</Checkbox>
      <Switch defaultChecked>Notifications</Switch>
    </section>
  );
}

export const AllCombinations: Story = {
  render: () => (
    <div className="grid grid-cols-3">
      {brands.flatMap((brand) =>
        modes.map((mode) => <Sample key={`${brand}-${mode}`} brand={brand} mode={mode} />),
      )}
    </div>
  ),
};
