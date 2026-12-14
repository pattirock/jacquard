import { Button, Tooltip } from "@pmateos/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Components/Tooltip",
  component: Tooltip,
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <div className="p-10">
      <Tooltip content="Copies the install command">
        <Button variant="secondary">Hover or focus me</Button>
      </Tooltip>
    </div>
  ),
};

export const Open: Story = {
  render: () => (
    <div className="p-10">
      <Tooltip content="Copies the install command" defaultOpen>
        <Button variant="secondary">Copy</Button>
      </Tooltip>
    </div>
  ),
};

export const Sides: Story = {
  render: () => (
    <div className="flex flex-wrap gap-6 p-12">
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <Tooltip key={side} content={`Shown on the ${side}`} side={side}>
          <Button variant="ghost">{side}</Button>
        </Tooltip>
      ))}
    </div>
  ),
};
