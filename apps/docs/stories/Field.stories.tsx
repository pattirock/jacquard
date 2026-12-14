import { Field, Input, Select, Textarea } from "@pmateos/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Forms/Field",
  component: Field,
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const TextInput: Story = {
  render: () => (
    <Field label="Name">
      <Input name="name" autoComplete="name" />
    </Field>
  ),
};

export const WithDescription: Story = {
  render: () => (
    <Field label="Email" description="We only use it to reply to you.">
      <Input type="email" name="email" />
    </Field>
  ),
};

export const WithError: Story = {
  render: () => (
    <Field label="Email" error="Enter a valid email address.">
      <Input type="email" name="email" defaultValue="not-an-email" />
    </Field>
  ),
};

export const Required: Story = {
  render: () => (
    <Field label="Company" required>
      <Input name="company" />
    </Field>
  ),
};

export const TextareaField: Story = {
  name: "Textarea",
  render: () => (
    <Field label="Message" description="Markdown is supported.">
      <Textarea name="message" placeholder="How can we help?" />
    </Field>
  ),
};

export const SelectField: Story = {
  name: "Select",
  render: () => (
    <Field label="Country">
      <Select name="country" placeholder="Choose a country">
        <option value="es">Spain</option>
        <option value="pt">Portugal</option>
        <option value="fr">France</option>
      </Select>
    </Field>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Field label="Plan" description="Contact sales to change your plan.">
      <Input name="plan" defaultValue="Enterprise" disabled />
    </Field>
  ),
};
