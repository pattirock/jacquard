import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { axeViolations } from "../../test-utils/axe.js";
import {
  clearToasts,
  dismissToast,
  getServerToasts,
  getToasts,
  subscribeToToasts,
  toast,
} from "./toast-store.js";
import { Toaster } from "./toaster.js";

afterEach(() => {
  cleanup();
  act(() => clearToasts());
});

describe("toast store", () => {
  it("adds toasts with increasing ids and notifies subscribers", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToToasts(listener);

    const first = toast({ title: "First" });
    const second = toast({ title: "Second" });

    expect(second).toBeGreaterThan(first);
    expect(getToasts().map((item) => item.title)).toEqual(["First", "Second"]);
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
  });

  it("dismisses by id and ignores unknown ids", () => {
    const listener = vi.fn();
    const id = toast({ title: "Bye" });
    const unsubscribe = subscribeToToasts(listener);

    dismissToast(9999);
    expect(listener).not.toHaveBeenCalled();

    dismissToast(id);
    expect(getToasts()).toEqual([]);
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it("stops notifying after unsubscribe", () => {
    const listener = vi.fn();
    subscribeToToasts(listener)();

    toast({ title: "Silent" });
    expect(listener).not.toHaveBeenCalled();
  });

  it("renders no toasts on the server", () => {
    toast({ title: "Client only" });
    expect(getServerToasts()).toEqual([]);
  });
});

describe("Toaster", () => {
  it("shows a toast with its title and description", () => {
    render(<Toaster />);
    act(() => {
      toast({ title: "Changes saved", description: "Your profile is up to date." });
    });

    expect(screen.getAllByText("Changes saved").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Your profile is up to date.").length).toBeGreaterThan(0);
  });

  it("closes a toast with its labelled dismiss button", () => {
    render(<Toaster dismissLabel="Close notification" />);
    act(() => {
      toast({ title: "Changes saved" });
    });

    fireEvent.click(screen.getByRole("button", { name: "Close notification" }));
    expect(screen.queryByRole("button", { name: "Close notification" })).toBeNull();
    expect(getToasts()).toEqual([]);
  });

  it("passes its label to the notifications region", () => {
    render(<Toaster label="Alerts" />);
    act(() => {
      toast({ title: "Changes saved" });
    });
    // The exact element and role of the region are Radix internals; what Jacquard
    // guarantees is that the label it receives reaches that region.
    expect(screen.getByLabelText("Alerts")).toBeTruthy();
  });

  it("styles danger toasts differently", () => {
    render(<Toaster />);
    act(() => {
      toast({ title: "Upload failed", variant: "danger" });
    });

    const closeButton = screen.getByRole("button", { name: "Dismiss" });
    expect(closeButton.parentElement?.className).toContain("border-danger");
  });

  it("has no axe violations with a toast open", async () => {
    render(<Toaster />);
    act(() => {
      toast({ title: "Changes saved", description: "Your profile is up to date." });
    });
    // Scoped to the toast: Radix adds hidden focus proxies around the viewport.
    const item = screen.getByRole("button", { name: "Dismiss" }).closest("li") as HTMLElement;
    expect(await axeViolations(item)).toEqual([]);
  });
});
