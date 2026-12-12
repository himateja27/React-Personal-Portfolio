import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

test("renders the Professional Experience route", async () => {
  window.history.pushState({}, "", "/experience");
  render(<App />);

  expect(
    await screen.findByRole("heading", { name: "Professional Experience" })
  ).toBeInTheDocument();
  expect(screen.getByText("Cisco Systems · Bangalore")).toBeInTheDocument();
});

test("opens and closes the Teja AI assistant", () => {
  window.history.pushState({}, "", "/");
  render(<App />);

  fireEvent.click(
    screen.getByRole("button", {
      name: "Open Teja AI personal portfolio assistant",
    })
  );
  expect(screen.getByRole("dialog", { name: /Teja AI personal portfolio assistant/i })).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Close Teja AI" }));
  expect(
    screen.getByRole("button", {
      name: "Open Teja AI personal portfolio assistant",
    })
  ).toBeInTheDocument();
});
