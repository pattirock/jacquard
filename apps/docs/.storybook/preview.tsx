import type { Decorator, Preview } from "@storybook/react-vite";

// Calico's body font. Apps that use the calico brand load it the same way.
import "@fontsource-variable/nunito";

import "./preview.css";

/**
 * Global theme decorator.
 *
 * Sets data-mode and data-brand on <html> (not on a wrapper) so that overlays
 * rendered in portals at the end of <body> (Dialog, Tooltip, Toast) follow the
 * selected theme too. Both attributes go on the same element, as theme.css expects.
 */
const withTheme: Decorator = (Story, context) => {
  const mode = String(context.globals.mode ?? "light");
  const brand = String(context.globals.brand ?? "jacquard");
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
          { value: "high-contrast", title: "High contrast", icon: "contrast" },
        ],
        dynamicTitle: true,
      },
    },
    brand: {
      description: "Brand",
      toolbar: {
        title: "Brand",
        icon: "paintbrush",
        items: [
          { value: "jacquard", title: "Jacquard" },
          { value: "calico", title: "Calico" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    mode: "light",
    brand: "jacquard",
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
