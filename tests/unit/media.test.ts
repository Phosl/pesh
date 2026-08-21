import { describe, expect, it } from "vitest";

import { focalPointToObjectPosition } from "@/lib/media";

describe("media helpers", () => {
  it("converts normalized focal points to CSS percentages", () => {
    expect(focalPointToObjectPosition({ x: 0.5, y: 0.43 })).toBe("50% 43%");
  });
});
