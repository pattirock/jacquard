import type { Decorator, Preview } from "@storybook/react-vite";

import "./preview.css";

/**
 * Global theme decorator.
 *
 * Sets data-mode and data-brand on <html> (not on a wrapper) so that overlays
 * rendered in portals at the end of <body> (Dialog, Tooltip, Toast) follow the
 * selected theme too. Project 2 adds real brands to the "brand" toolbar.
 */
const withTheme: Decorator = (Story, context) => {
  const mode = String(context.globals.mode ?? "light");
  const brand = String(context.globals.brand ?? "default");
  document.documentElement.dataset.mode = mode;
  document.documentElement.dataset.brand = brand;
  return <Story />;
};

const preview: Preview = {
  globalTypes: {
    mode: {
      description: "Colour mode",
      toolbar: {
        title: "Mode",
        icon: "contrast",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
    brand: {
      description: "Brand (more brands arrive with Project 2)",
      toolbar: {
        title: "Brand",
        icon: "paintbrush",
        items: [{ value: "default", title: "Default" }],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    mode: "light",
    brand: "default",
  },
  decorators: [withTheme],
  parameters: {
    layout: "padded",
    controls: { expanded: true },
    options: {
      storySort: {
        order: ["Introduction", "Theming", "Components", "Forms"],
      },
    },
  },
};

export default preview;
