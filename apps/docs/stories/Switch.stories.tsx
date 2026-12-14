import { Field, Switch } from "@pmateos/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Forms/Switch",
  component: Switch,
  args: { children: "Enable notifications" },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const On: Story = {
  args: { defaultChecked: true },
};

export const WithDescription: Story = {
  render: () => (
    <Field description="We send at most one email per week.">
      <Switch name="digest">Weekly digest</Switch>
    </Field>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
};
