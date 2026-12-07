import { describe, expect, it } from "vitest";

import { personalMenusFor } from "./navItems";

describe("personalMenusFor", () => {
  it("keeps every life menu in the Nexus hub", () => {
    expect(personalMenusFor("hub").map((item) => item.path)).toEqual([
      "/executive",
      "/todo",
      "/habits",
      "/schedule",
      "/vault",
      "/workouts",
    ]);
  });

  it("hides the life menus in the Nexus Finance app", () => {
    expect(personalMenusFor("finance")).toEqual([]);
  });
});
