import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "../App";

describe("CareerOS UI — Accessibility & Core Interactions", () => {
  it("provides a skip-to-main-content link and proper page landmarks", () => {
    render(<App />);

    const skipLink = screen.getByRole("link", { name: /skip to main content/i });
    expect(skipLink).toHaveAttribute("href", "#main-content");

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: /workspace navigation/i })).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("supports WAI-ARIA tablist switching and keyboard Left/Right/Home/End navigation", async () => {
    const user = userEvent.setup();
    render(<App />);

    const tablist = screen.getByRole("tablist", { name: /careeros sections/i });
    const tabs = within(tablist).getAllByRole("tab");
    expect(tabs).toHaveLength(7);

    const dashboardTab = screen.getByRole("tab", { name: "Dashboard" });
    expect(dashboardTab).toHaveAttribute("aria-selected", "true");
    expect(dashboardTab).toHaveAttribute("tabindex", "0");

    // Keyboard ArrowRight moves focus & selects Skills tab
    dashboardTab.focus();
    await user.keyboard("{ArrowRight}");
    const skillsTab = screen.getByRole("tab", { name: "Skills" });
    expect(skillsTab).toHaveFocus();
    expect(skillsTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", skillsTab.id);

    // End jumps to College View tab
    await user.keyboard("{End}");
    const collegeTab = screen.getByRole("tab", { name: "College View" });
    expect(collegeTab).toHaveFocus();
    expect(collegeTab).toHaveAttribute("aria-selected", "true");
    expect(
      await screen.findByRole("heading", { level: 1, name: /college cohort overview/i })
    ).toBeInTheDocument();

    // Home jumps back to Dashboard
    await user.keyboard("{Home}");
    expect(dashboardTab).toHaveFocus();
    expect(dashboardTab).toHaveAttribute("aria-selected", "true");
  });

  it("updates the skill readiness score when skill rating buttons are clicked", async () => {
    const user = userEvent.setup();
    render(<App />);

    // Load demo student so profile is active, then switch to Skills tab
    await user.click(screen.getAllByRole("button", { name: /load demo student/i })[0]);
    await user.click(screen.getByRole("tab", { name: "Skills" }));

    const scoreEl = screen.getByTestId("skill-score-value");
    const initialScore = Number.parseInt(scoreEl.textContent || "0", 10);

    // Rate "Automated Testing & Debugging" (currently None in demo) as "Strong"
    const testingGroup = screen.getByRole("radiogroup", {
      name: /rate your proficiency in automated testing & debugging/i,
    });
    const strongBtn = within(testingGroup).getByRole("radio", { name: "Strong" });
    await user.click(strongBtn);

    const updatedScore = Number.parseInt(scoreEl.textContent || "0", 10);
    expect(updatedScore).toBeGreaterThan(initialScore);
  });

  it("shows validation messages for empty input on Resume and Interview tabs", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Offline test"));

    render(<App />);

    // Resume tab empty input check
    await user.click(screen.getByRole("tab", { name: "Resume" }));
    await user.click(screen.getByRole("button", { name: /review my resume/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/please paste at least 30 characters/i);

    // Interview tab: load a fallback question, then submit empty answer
    await user.click(screen.getByRole("tab", { name: "Interview" }));
    await user.click(screen.getByRole("button", { name: /get next question/i }));
    await user.click(screen.getByRole("button", { name: /submit answer for feedback/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/write at least a couple of sentences/i);

    fetchSpy.mockRestore();
  });
});
