import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import SidebarProfileCard from "./SidebarProfileCard";
import { useGamificationStore } from "@/store/gamificationStore";

describe("SidebarProfileCard", () => {
  beforeEach(() => {
    useGamificationStore.setState({ xp: 230 });
  });

  it("shows the current level and XP into that level", () => {
    render(<SidebarProfileCard />);

    expect(screen.getByText("30 / 100 XP")).toBeInTheDocument();
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "30");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
  });
});
