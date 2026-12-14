import { Button, Dialog, DialogClose, Field, Input } from "@pmateos/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Components/Dialog",
  component: Dialog,
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const WithTrigger: Story = {
  render: () => (
    <Dialog
      trigger={<Button variant="secondary">Delete project</Button>}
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
  ),
};

/** Rendered open for visual regression tests; it traps focus, so it is not shown inline in the docs page. */
export const Open: Story = {
  parameters: { docs: { disable: true } },
  render: () => (
    <Dialog
      defaultOpen
      title="Invite a teammate"
      description="They will get an email with a link to join."
      footer={
        <>
          <DialogClose>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <Button>Send invite</Button>
        </>
      }
    >
      <Field label="Email">
        <Input type="email" name="email" />
      </Field>
    </Dialog>
  ),
};
