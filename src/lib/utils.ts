import { createCn } from "cn/config";

/**
 * Class-name merger that knows ValSpot's custom design tokens.
 *
 * Without this, the merger treats custom font sizes like `text-body-sm` as
 * text colors and silently drops `text-muted-foreground`. Keep these lists in
 * sync with the @theme blocks in src/app/globals.css.
 */
export const cn = createCn({
  extend: {
    theme: {
      text: [
        "caption",
        "body-sm",
        "body",
        "lead",
        "title",
        "heading",
        "display",
        "hero",
      ],
      spacing: [
        "hairline",
        "tight",
        "snug",
        "base",
        "group",
        "block",
        "section",
        "page",
      ],
      shadow: ["surface", "raised", "overlay"],
      tracking: ["label"],
    },
  },
});
