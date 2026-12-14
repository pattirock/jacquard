"use client";

import { Button } from "@pmateos/ui";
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
