---
version: alpha
name: Make My Marriage
description: Premium wedding planning workspace for Indian couples. Warm, elegant and calm; rose and ivory with a touch of marigold.
colors:
  primary: "#8E2B47"
  on-primary: "#FFFFFF"
  primary-hover: "#74213A"
  primary-container: "#F5E3E8"
  on-primary-container: "#5C1A2E"
  background: "#FBF8F3"
  surface: "#FFFFFF"
  surface-muted: "#F4EEE8"
  outline: "#E8DED7"
  on-surface: "#2A2125"
  on-surface-muted: "#6B5F63"
  accent: "#C9963A"
  accent-container: "#FAF0DC"
  on-accent-container: "#6B4A0F"
  botanical: "#5E7560"
  success: "#25683F"
  success-container: "#E3F2E8"
  warning: "#B45309"
  warning-container: "#FDF1E0"
  error: "#C62828"
  error-container: "#FDECEC"
  info: "#2F5E8A"
  info-container: "#E7EFF7"
typography:
  display:
    fontFamily: Cormorant Garamond
    fontSize: 56px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Cormorant Garamond
    fontSize: 36px
    fontWeight: 600
    lineHeight: 1.15
  headline-md:
    fontFamily: Cormorant Garamond
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.2
  headline-sm:
    fontFamily: Cormorant Garamond
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.25
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.4
  body-lg:
    fontFamily: Inter
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.6
  body-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.06em
  numeric-lg:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.01em
    fontFeature: '"tnum" 1'
  numeric-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: 500
    lineHeight: 1.4
    fontFeature: '"tnum" 1'
rounded:
  sm: 6px
  md: 8px
  lg: 12px
  xl: 20px
  full: 9999px
spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  xxxl: 64px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 12px
    height: 40px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 12px
    height: 40px
  button-ghost:
    backgroundColor: "{colors.background}"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 12px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 12px
    height: 44px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 24px
  stat-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.numeric-lg}"
    rounded: "{rounded.lg}"
    padding: 20px
  nav-item-active:
    backgroundColor: "{colors.primary-container}"
    textColor: "{colors.on-primary-container}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 10px
  chip-neutral:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 6px
  chip-success:
    backgroundColor: "{colors.success-container}"
    textColor: "{colors.success}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 6px
  chip-warning:
    backgroundColor: "{colors.warning-container}"
    textColor: "{colors.warning}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 6px
  chip-error:
    backgroundColor: "{colors.error-container}"
    textColor: "{colors.error}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 6px
  chip-info:
    backgroundColor: "{colors.info-container}"
    textColor: "{colors.info}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 6px
  chip-accent:
    backgroundColor: "{colors.accent-container}"
    textColor: "{colors.on-accent-container}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 6px
  monogram-dot:
    backgroundColor: "{colors.accent}"
    rounded: "{rounded.full}"
    size: 8px
  botanical-line:
    textColor: "{colors.botanical}"
    size: 96px
  table-header:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label-sm}"
    padding: 12px
  table-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    padding: 14px
    height: 52px
  side-panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    padding: 24px
    width: 440px
  invitation-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.xl}"
    padding: 32px
---

## Overview

Make My Marriage is where an Indian couple runs a multi-event wedding: haldi, mehendi, sangeet, the main ceremony and the reception. It holds their guest list, their vendors and their money, so the interface must feel **trustworthy first, beautiful second**. Think of a quiet private bank designed by someone who loves flowers.

The product has two moods that share one system:

- **Working screens** (dashboard, guests, finance, tasks, settings) are calm, precise and plain. No decoration. Clear hierarchy, generous white space, readable tables.
- **Ceremonial screens** (landing page, login, guest invitation, thank-you, empty states) may be more expressive: larger serif type, more air, and thin botanical line drawings.

Keywords: warm, elegant, minimal, assured, unhurried, modern. Not: festive, glittery, ornate, cartoonish, busy.

Most guests and family managers use phones, so layouts are designed mobile-first and expand to desktop. Admins (the couple) use both.

## Colors

The palette is rose and ivory, with marigold as a small warm spark.

- **Primary (deep rose #8E2B47)** marks the single most important action on a screen, the active navigation item, and key highlights. Use it sparingly; most of a screen is ivory, white and charcoal.
- **Primary container (blush #F5E3E8)** is for selected rows, the active nav pill and soft highlight areas. Text on it uses on-primary-container.
- **Background (ivory #FBF8F3)** is the page. **Surface (white)** is for cards, tables and panels, which sit on ivory with a 1px outline.
- **On-surface (charcoal #2A2125)** for text; **on-surface-muted (#6B5F63)** for secondary text, captions and table headers.
- **Accent (marigold #C9963A)** is decoration only: a thin rule, a small dot, a monogram detail, a star on a date. Never use it for text on ivory or for buttons; it is too light to read.
- **Botanical (leaf #5E7560)** is only for line illustrations.
- **Status colors** are deliberately different from the brand: error is a brighter, cooler red than the rose, and warning is orange-brown rather than marigold. Status always pairs a color with a word ("Overdue", "Paid"), never color alone.

Light theme only in v1.

## Typography

Two families, one job each.

- **Cormorant Garamond (semibold 600)** for page titles, section titles, event names and the couple's names on the invitation. It brings the wedding warmth. Never use it below 20px or for body text, labels, tables or buttons.
- **Inter** for everything else: body text, labels, buttons, tables, forms and numbers.
- **Numbers** use Inter with tabular figures so columns of amounts line up. Money is always in Indian format with the rupee sign: ₹1,25,000, ₹40,000.50. Large figures on stat cards use numeric-lg.
- Small uppercase labels (label-sm) are for table headers and section eyebrows only.
- Keep copy short. Prefer a heading plus one line over a paragraph.

## Layout

- 8px spacing grid. Default gaps: 16px inside cards, 24px between cards, 32–48px between page sections.
- **Desktop app shell:** a 248px left sidebar (logo, wedding switcher, navigation), a top bar inside the content area (page title on the left, primary action on the right), and content with a maximum width of 1200px.
- **Mobile app shell:** a top bar with the page title and a bottom tab bar with up to five items (Home, Events, Guests, Money, More). Primary actions sit in a full-width button at the bottom of the screen or a top-right button.
- **Detail views** open as a right-side panel (440px) on desktop and as a full-screen sheet on mobile, so the user never loses the list behind them.
- **Ceremonial screens** use a single centered column (max 640px) with lots of vertical space.
- **Search** belongs to a list, in that list's toolbar ("Search families"). There is no global search in v1. The exported Stitch screens still show a search field in the top bar and a "Recent activity" card on the dashboard; leave both out.
- Tables become stacked cards on mobile: the title on top, two or three key facts below, the amount right-aligned.

## Elevation & Depth

The system is almost flat. Cards are separated from the ivory page by a 1px outline (#E8DED7), not by shadows. Only floating layers get a soft shadow: side panels, menus, dialogs and toasts (a large, very light, warm-tinted shadow). Never stack shadows or use them for decoration.

## Shapes

- Buttons and inputs: 8px corners. Cards and tables: 12px. The invitation card and hero images: 20px. Chips and avatars: fully round.
- Lines are thin: 1px outlines and dividers.
- The brand mark is a simple "MM" monogram in Cormorant Garamond inside a thin circle, with a small marigold dot. Until a real logo exists, use the monogram plus the wordmark "Make My Marriage".
- Botanical illustrations are single-weight line drawings (1.25px stroke, leaf green or deep rose) of leaves, a marigold, a rose or a lily stem. Use one or two small ones per ceremonial screen, placed at corners or beside headings. Never behind text, never filled, never on working screens.

## Motion & Micro-interaction

Quiet and quick. State changes (hover, selected, toggles) take 150ms; panels and sheets slide in over about 220ms. No bouncing, confetti or parallax. Saving shows a small toast ("Payment added") in the bottom corner. Respect reduced-motion settings.

## Voice & Content Strategy

Warm, plain and brief, like a capable friend helping plan the wedding. Use "you" and "your wedding". Name things the way families do: "Sharma family", "Haldi", "Groom's side", "Advance paid". Buttons say exactly what happens ("Send invites", "Add payment", "Approve 24 photos"). Error messages say what went wrong and what to do next. Avoid jargon such as "entity", "record" or "submit". English only in v1.

## Components

- **Buttons:** one primary (deep rose, white text) per view; secondary buttons are white with a 1px outline; ghost buttons are rose text only. 40px tall on desktop, 48px on mobile.
- **Inputs:** white, 1px outline, 8px corners, label above the field, helper or error text below. Focus ring is deep rose.
- **Cards:** white, 1px outline, 12px corners, 24px padding, a title in title-md or headline-sm.
- **Stat cards:** a small muted label on top, a large tabular number, and an optional one-line comparison below ("₹12,40,000 of ₹25,00,000 paid").
- **Tables:** ivory header row with small uppercase muted labels, white rows 52px tall separated by hairlines, amounts right-aligned in tabular figures, row actions in a "⋯" menu at the right end. Selected rows are blush.
- **Status chips:** pill shaped, tinted background with a darker text of the same color, always with a word. The accent chip (marigold tint) marks something special, such as "Today" or "Main ceremony"; the info chip marks neutral facts such as "Invited".
- **Navigation:** the sidebar's active item is a blush pill with rose text and icon; icons are thin outline icons (1.5px stroke).
- **Side panel:** white, slides from the right, a header with title and close button, content, and a sticky footer for actions.
- **Progress:** thin bars (6px, fully rounded) in rose on a blush track, for RSVP and payment progress.
- **Empty states:** a small botanical line drawing, one serif heading, one line of guidance and one primary button.
- **Invitation card:** white on ivory, 20px corners, centered serif names, a thin marigold rule, event cards stacked inside.

## Do's and Don'ts

- Do keep each screen focused on one main task with one primary button.
- Do leave generous white space; when in doubt, remove rather than add.
- Do use real, specific sample content (Indian names, rupee amounts, event names).
- Do show money in Indian format with tabular figures, right-aligned.
- Don't use gradients, glitter, gold foil effects, heavy shadows, mandala patterns, or religious symbols.
- Don't use more than one decorative illustration per area, and none on working screens.
- Don't use marigold or leaf green for text, buttons or status.
- Don't use pure black (#000) or pure white page backgrounds; the page is ivory.
- Don't use stock photos of couples or rings; prefer typography, line drawings and white space.
- Don't put the serif font in tables, forms, buttons or small text.
