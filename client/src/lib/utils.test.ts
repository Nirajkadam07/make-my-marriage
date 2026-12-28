import { describe, expect, it } from "vitest";
import css from "@/index.css?raw";
import { cn, TEXT_SIZES } from "./utils";

describe("cn", () => {
  it("knows every text size in index.css", () => {
    const sizes = [...css.matchAll(/^\s*--text-([a-z-]+?):/gm)]
      .map(([, name]) => name)
      .filter((name) => !name?.includes("--"));

    expect(sizes).not.toHaveLength(0);
    expect(TEXT_SIZES).toEqual(sizes);
  });

  it.each(TEXT_SIZES)("keeps text-%s next to a text color", (size) => {
    expect(cn(`text-${size}`, "text-primary")).toBe(`text-${size} text-primary`);
  });

  it("lets a later class replace an earlier one", () => {
    expect(cn("text-sm text-primary", "text-label-md text-error")).toBe("text-label-md text-error");
  });
});
