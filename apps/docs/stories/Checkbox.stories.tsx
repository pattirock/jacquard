import { Checkbox, Field } from "@pmateos/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Forms/Checkbox",
  component: Checkbox,
  args: { children: "Email me product updates" },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Checked: Story = {
  args: { defaultChecked: true },
};

export const Indeterminate: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Checkbox indeterminate>Select all topics</Checkbox>
      <div className="flex flex-col gap-2 pl-6">
        <Checkbox defaultChecked>Design tokens</Checkbox>
        <Checkbox>Accessibility</Checkbox>
      </div>
    </div>
  ),
};

export const WithError: Story = {
  render: () => (
    <Field error="You must accept the terms to continue.">
      <Checkbox name="terms">I accept the terms and conditions</Checkbox>
    </Field>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, defaultChecked: true },
};
