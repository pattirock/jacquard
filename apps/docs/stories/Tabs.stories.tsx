import { Tabs, TabsContent, TabsList, TabsTrigger } from "@pmateos/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Components/Tabs",
  component: Tabs,
} satisfies Meta;

export default meta;
type Story = StoryObj;

function Panels() {
  return (
    <>
      <TabsContent value="tokens">Design tokens become --ds-* CSS variables.</TabsContent>
      <TabsContent value="primitives">Headless, accessible behaviour.</TabsContent>
      <TabsContent value="components">Styled React 19 components.</TabsContent>
    </>
  );
}

export const Default: Story = {
  render: () => (
    <Tabs defaultValue="tokens">
      <TabsList aria-label="Jacquard layers">
        <TabsTrigger value="tokens">Tokens</TabsTrigger>
        <TabsTrigger value="primitives">Primitives</TabsTrigger>
        <TabsTrigger value="components">Components</TabsTrigger>
      </TabsList>
      <Panels />
    </Tabs>
  ),
};

export const WithDisabledTab: Story = {
  render: () => (
    <Tabs defaultValue="tokens">
      <TabsList aria-label="Jacquard layers">
        <TabsTrigger value="tokens">Tokens</TabsTrigger>
        <TabsTrigger value="primitives" disabled>
          Primitives
        </TabsTrigger>
        <TabsTrigger value="components">Components</TabsTrigger>
      </TabsList>
      <Panels />
    </Tabs>
  ),
};

export const Vertical: Story = {
  render: () => (
    <Tabs defaultValue="tokens" orientation="vertical">
      <TabsList aria-label="Jacquard layers">
        <TabsTrigger value="tokens">Tokens</TabsTrigger>
        <TabsTrigger value="primitives">Primitives</TabsTrigger>
        <TabsTrigger value="components">Components</TabsTrigger>
      </TabsList>
      <Panels />
    </Tabs>
  ),
};
