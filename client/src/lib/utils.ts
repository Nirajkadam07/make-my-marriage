import { createCn } from "cn/config";

/**
 * The text sizes defined in index.css. Without this list, `cn` takes `text-label-md` for a color
 * and silently drops it when a real color such as `text-primary` follows.
 */
export const TEXT_SIZES = [
  "display",
  "headline-lg",
  "headline-md",
  "headline-sm",
  "title-md",
  "body-lg",
  "body-md",
  "body-sm",
  "label-md",
  "label-sm",
  "numeric-lg",
  "numeric-md",
];

/** Joins class names; when two conflict, the later one wins. */
export const cn = createCn({
  extend: { classGroups: { "font-size": [{ text: TEXT_SIZES }] } },
});
