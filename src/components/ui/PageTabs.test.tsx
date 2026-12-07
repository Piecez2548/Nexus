import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import PageTabs from "./PageTabs";

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="search">{location.search}</output>;
}

function renderTabs(initialEntry = "/accounts") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route
          path="/accounts"
          element={
            <>
              <PageTabs
                label="Accounts & Net Worth"
                tabs={[
                  { id: "accounts", label: "Accounts", content: <p>accounts page</p> },
                  { id: "net-worth", label: "Net Worth", content: <p>net worth page</p> },
                ]}
              />
              <LocationProbe />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("PageTabs", () => {
  it("opens the first tab by default and renders only its page", () => {
    renderTabs();
    expect(screen.getByRole("tablist", { name: "Accounts & Net Worth" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Accounts" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("accounts page");
    expect(screen.queryByText("net worth page")).not.toBeInTheDocument();
  });

  it("opens the tab named in ?tab=", () => {
    renderTabs("/accounts?tab=net-worth");
    expect(screen.getByRole("tab", { name: "Net Worth" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("net worth page");
  });

  it("falls back to the first tab for an unknown ?tab=", () => {
    renderTabs("/accounts?tab=nope");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("accounts page");
  });

  it("writes the chosen tab to the URL and clears it for the first tab", () => {
    renderTabs();
    fireEvent.click(screen.getByRole("tab", { name: "Net Worth" }));
    expect(screen.getByTestId("search")).toHaveTextContent("?tab=net-worth");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("net worth page");

    fireEvent.click(screen.getByRole("tab", { name: "Accounts" }));
    expect(screen.getByTestId("search")).toBeEmptyDOMElement();
  });

  it("moves between tabs with the arrow, Home and End keys", () => {
    renderTabs();
    const tablist = screen.getByRole("tablist");
    fireEvent.keyDown(tablist, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Net Worth" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Net Worth" })).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(tablist, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Accounts" })).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(tablist, { key: "End" });
    expect(screen.getByRole("tab", { name: "Net Worth" })).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tablist, { key: "Home" });
    expect(screen.getByRole("tab", { name: "Accounts" })).toHaveAttribute("aria-selected", "true");
  });

  it("keeps only the selected tab in the tab order", () => {
    renderTabs();
    expect(screen.getByRole("tab", { name: "Accounts" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("tab", { name: "Net Worth" })).toHaveAttribute("tabindex", "-1");
  });
});
