"use client";

import { Button, toast } from "@pmateos/ui";
import { useState } from "react";

/** Proves that Button also works inside a Client Component with event handlers. */
export function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div className="flex items-center gap-3">
      <Button onClick={() => setCount((value) => value + 1)}>Clicked {count} times</Button>
      <Button variant="ghost" onClick={() => setCount(0)} disabled={count === 0}>
        Reset
      </Button>
    </div>
  );
}

/** toast() is called from a client-side event handler; <Toaster /> lives in the layout. */
export function ToastDemo() {
  return (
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
          toast({ title: "Upload failed", description: "Try again later.", variant: "danger" })
        }
      >
        Show error toast
      </Button>
    </div>
  );
}
