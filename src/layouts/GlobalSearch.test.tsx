import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import GlobalSearch from "./GlobalSearch";

describe("GlobalSearch", () => {
  it("focuses the search box on Ctrl+K and hides the hint once typing", () => {
    render(<GlobalSearch />, { wrapper: MemoryRouter });
    const input = screen.getByRole("textbox");

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(input).toHaveFocus();

    expect(screen.getByText(/K$/)).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "coffee" } });
    expect(screen.queryByText(/^(⌘K|Ctrl K)$/)).not.toBeInTheDocument();
  });
});
