import { Button } from "@pmateos/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const variants = ["primary", "secondary", "ghost"] as const;
const sizes = ["sm", "md", "lg"] as const;

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "Save changes", variant: "primary", size: "md" },
  argTypes: {
    variant: { control: "inline-radio", options: variants },
    size: { control: "inline-radio", options: sizes },
    asChild: { table: { disable: true } },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-3">
      {variants.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {sizes.map((size) => (
        <Button key={size} {...args} size={size}>
          {size}
        </Button>
      ))}
    </div>
  ),
};

export const AsLink: Story = {
  args: { asChild: true, variant: "secondary", children: <a href="#docs">Read the docs</a> },
};

export const Disabled: Story = {
  args: { disabled: true },
};
