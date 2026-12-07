import { describe, expect, it } from "vitest";
import { countRecentCheckIns, getDayPart, getDueChipKind, localDateKey } from "./dashboardLabels";

describe("getDayPart", () => {
  it("splits the day into four parts", () => {
    expect(getDayPart(new Date(2026, 11, 7, 6))).toBe("morning");
    expect(getDayPart(new Date(2026, 11, 7, 13))).toBe("afternoon");
    expect(getDayPart(new Date(2026, 11, 7, 18))).toBe("evening");
    expect(getDayPart(new Date(2026, 11, 7, 23))).toBe("night");
    expect(getDayPart(new Date(2026, 11, 7, 2))).toBe("night");
  });
});

describe("getDueChipKind", () => {
  const now = new Date(2026, 11, 31, 10);

  it("labels overdue, today, tomorrow and later dates", () => {
    expect(getDueChipKind("2026-12-30", now)).toBe("overdue");
    expect(getDueChipKind("2026-12-31", now)).toBe("today");
    expect(getDueChipKind("2027-01-01", now)).toBe("tomorrow");
    expect(getDueChipKind("2027-01-05", now)).toBe("upcoming");
  });
});

describe("countRecentCheckIns", () => {
  const now = new Date(2026, 11, 7, 9);

  it("counts distinct check-ins in the last seven days, today included", () => {
    const dates = ["2026-12-07", "2026-12-07", "2026-12-05", "2026-12-01", "2026-11-30"];
    expect(countRecentCheckIns(dates, now)).toBe(3);
  });

  it("returns zero with no history", () => {
    expect(countRecentCheckIns([], now)).toBe(0);
  });
});

describe("localDateKey", () => {
  it("pads month and day", () => {
    expect(localDateKey(new Date(2026, 0, 3))).toBe("2026-01-03");
  });
});
