import { describe, expect, it } from "vitest";
import { rankFor } from "../src/pages/PatTheBiscuit";

describe("rankFor", () => {
  it("names each score band", () => {
    expect(rankFor(-4)).toBe("Scratch Magnet 🩹");
    expect(rankFor(0)).toBe("Scratch Magnet 🩹");
    expect(rankFor(9)).toBe("Loaf Novice 🍞");
    expect(rankFor(10)).toBe("Purr Apprentice 😺");
    expect(rankFor(29)).toBe("Certified Biscuit Whisperer 💛");
    expect(rankFor(30)).toBe("Supreme Loaf Lord 👑");
  });
});
