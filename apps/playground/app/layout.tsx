import { Toaster } from "@pmateos/ui";
import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "Jacquard playground",
  description: "A real Next.js 16 consumer of the compiled @pmateos/ui package.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-mode="light">
      <body className="bg-surface text-fg antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
