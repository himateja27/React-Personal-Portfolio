import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";
import {
  groundedProfileFallback,
  suggestedQuestions,
} from "./components/TejaAI";

test("renders the Professional Experience route", async () => {
  window.history.pushState({}, "", "/experience");
  render(<App />);

  expect(
    await screen.findByRole("heading", { name: "Professional Experience" })
  ).toBeInTheDocument();
  expect(screen.getByText("Cisco Systems · Bangalore")).toBeInTheDocument();
});

test("shows only six mixed-category suggested questions", () => {
  expect(suggestedQuestions).toHaveLength(6);
  expect(suggestedQuestions).toEqual(expect.arrayContaining([
    "Tell me about Hima Teja.",
    "What does he do at Cisco?",
    "What are his technical skills?",
    "What projects has he built?",
    "How many certifications does he have?",
    "Can I download his resume?",
  ]));
});

test("does not infer freelance or personal project categories", () => {
  expect(groundedProfileFallback("Are the AI Smart Food Ordering and FactoryIQ projects freelance?")).toBe(
    "Hima Teja's profile lists these projects, but it doesn't specify whether they were freelance work."
  );
  expect(groundedProfileFallback("What freelance projects has Hima worked on?")).toContain("Crown Home Spaces");
  expect(groundedProfileFallback("Which projects did he build for clients?")).toContain("Fighters Combat Academy");
  expect(groundedProfileFallback("What personal projects has he made?")).toContain("doesn't specify whether they were personal projects");
});

test("answers tenure and certification shorthand without inventing facts", () => {
  expect(groundedProfileFallback("how many year of exp")).toContain("September 2026");
  expect(groundedProfileFallback("How many certificates?")).toBe("Hima Teja has 3 certifications.");
  expect(groundedProfileFallback("How many certs does he have?")).toBe("Hima Teja has 3 certifications.");
  expect(groundedProfileFallback("What certs does he have?")).toContain("Vcube Software Solutions");
  expect(groundedProfileFallback("List his certificates.")).toContain("Infosys Springboard");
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
