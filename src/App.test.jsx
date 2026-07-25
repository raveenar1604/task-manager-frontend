import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "./App";

beforeEach(() => {
  vi.restoreAllMocks();
});

afterEach(() => {
  cleanup();
});

test("loads and displays tasks from the API", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => [{ id: 1, title: "Review CI", completed: false }],
  });

  render(<App />);

  expect(await screen.findByText("Review CI")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith(
    "http://localhost:8000/api/tasks",
    expect.any(Object),
  );
});

test("creates a task", async () => {
  const user = userEvent.setup();
  vi.spyOn(globalThis, "fetch")
    .mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [],
    })
    .mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({ id: 2, title: "Ship frontend", completed: false }),
    });

  render(<App />);
  await screen.findByText("No tasks yet. Add the first one above.");

  await user.type(screen.getByLabelText("New task"), "Ship frontend");
  await user.click(screen.getByRole("button", { name: "Add task" }));

  expect(await screen.findByText("Ship frontend")).toBeInTheDocument();
});

test("shows a retry action when the API is unavailable", async () => {
  vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));

  render(<App />);

  expect(
    await screen.findByText("We couldn’t reach the task service."),
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
});
