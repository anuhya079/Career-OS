import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { describe, expect, it, vi } from "vitest";
import App from "../App";

describe("CareerOS Accessibility — axe-core audits for all 7 views", () => {
  it("Dashboard view (with demo student) has zero axe accessibility violations", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.click(screen.getAllByRole("button", { name: /load demo student/i })[0]);
    expect(screen.getByRole("heading", { level: 1, name: /aarav nair/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("Skills view has zero axe accessibility violations", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.click(screen.getAllByRole("button", { name: /load demo student/i })[0]);
    await user.click(screen.getByRole("tab", { name: "Skills" }));
    expect(screen.getByRole("heading", { level: 1, name: /skill matrix/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("Roadmap view has zero axe accessibility violations", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.click(screen.getAllByRole("button", { name: /load demo student/i })[0]);
    await user.click(screen.getByRole("tab", { name: "Roadmap" }));
    expect(
      screen.getByRole("heading", { level: 1, name: /12-week ai roadmap/i })
    ).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("Role Fit view has zero axe accessibility violations", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.click(screen.getAllByRole("button", { name: /load demo student/i })[0]);
    await user.click(screen.getByRole("tab", { name: "Role Fit" }));
    expect(
      screen.getByRole("heading", { level: 1, name: /role fit explorer/i })
    ).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("Resume view has zero axe accessibility violations", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.click(screen.getAllByRole("button", { name: /load demo student/i })[0]);
    await user.click(screen.getByRole("tab", { name: "Resume" }));
    expect(screen.getByRole("heading", { level: 1, name: /resume reviewer/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("Interview view has zero axe accessibility violations", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Offline test"));
    const { container } = render(<App />);

    await user.click(screen.getAllByRole("button", { name: /load demo student/i })[0]);
    await user.click(screen.getByRole("tab", { name: "Interview" }));
    await user.click(screen.getByRole("button", { name: /get next question/i }));
    expect(
      screen.getByRole("heading", { level: 1, name: /mock interview coach/i })
    ).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
    fetchSpy.mockRestore();
  });

  it("College View has zero axe accessibility violations", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.click(screen.getByRole("tab", { name: "College View" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: /college cohort overview/i })
    ).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
