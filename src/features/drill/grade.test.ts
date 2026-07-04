import { describe, expect, it } from "vitest";
import { gradeBlindMap, gradeMultipleChoice, ratingFromCorrect } from "./grade.ts";

describe("gradeBlindMap", () => {
  const brasilia = { lng: -47.88, lat: -15.79 };

  it("accepts a click within tolerance", () => {
    // ~50 km away, tolerance 250 km → correct.
    expect(gradeBlindMap({ lng: -47.5, lat: -15.5 }, brasilia, 250)).toBe(true);
  });

  it("rejects a click outside tolerance", () => {
    // Rio de Janeiro ~930 km from Brasília, tolerance 250 km → wrong.
    expect(gradeBlindMap({ lng: -43.17, lat: -22.91 }, brasilia, 250)).toBe(false);
  });

  it("is exactly on the boundary inclusive", () => {
    expect(gradeBlindMap(brasilia, brasilia, 250)).toBe(true);
  });
});

describe("gradeMultipleChoice", () => {
  it("accepts the exact answer", () => {
    expect(gradeMultipleChoice("Canberra", "Canberra")).toBe(true);
  });
  it("rejects a wrong option", () => {
    expect(gradeMultipleChoice("Sydney", "Canberra")).toBe(false);
  });
});

describe("ratingFromCorrect", () => {
  it("maps correct → good, incorrect → again", () => {
    expect(ratingFromCorrect(true)).toBe("good");
    expect(ratingFromCorrect(false)).toBe("again");
  });
});
