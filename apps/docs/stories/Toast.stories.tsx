import { Button, Toaster, toast } from "@pmateos/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Components/Toast",
  component: Toaster,
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Examples: Story = {
  render: () => (
    <>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="secondary"
          onClick={() =>
            toast({ title: "Changes saved", description: "Your profile is up to date." })
          }
        >
          Show toast
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast({
              title: "Upload failed",
              description: "The file is larger than 10 MB.",
              variant: "danger",
            })
          }
        >
          Show error toast
        </Button>
      </div>
      <Toaster />
    </>
  ),
};
