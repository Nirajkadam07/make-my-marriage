# Make My Marriage — Stitch Prompts (Batch 1)

Dec 7, 2026 · @Niraj

## How to use

Import `DESIGN.md` once, then paste one screen prompt at a time. Never paste several prompts together: Stitch drifts when asked for many screens at once.

1. **Create one Stitch project** named "Make My Marriage". Keep every screen in this project.
2. **Import `DESIGN.md` as the project's design system.** Stitch's menu labels change often; look for Design system, Theme, or Import DESIGN.md. Check that the swatches show deep rose, ivory and marigold before going on.
3. **Paste Prompt 1.** Choose **Web** or **Mobile** as each prompt says at the top.
4. **Review it** with the checklist at the end of this doc. Fix problems with short follow-ups, one change per follow-up (examples at the end).
5. **Move to the next prompt** only when you're happy. Order matters: the landing page and dashboard set the look that later screens copy.
6. **Make the second size.** For screens marked "also make", ask Stitch for the other size after the first is right: "Create the mobile version of this screen."
7. **Export.** Download the HTML/CSS or copy to Figma, and save screenshots in your project folder. They are references; you'll still write the React code yourself.

**If DESIGN.md import isn't available**, paste this style header at the top of every prompt instead:

```text
STYLE: Make My Marriage, a premium Indian wedding planning SaaS. Warm, elegant, calm, trustworthy, minimalist; not festive or cluttered. Light theme only.
Colors: deep rose #8E2B47 (primary buttons, active states, key highlights only), blush #F5E3E8 (selected and soft backgrounds), ivory #FBF8F3 (page background), white #FFFFFF (cards), charcoal #2A2125 (text), muted #6B5F63 (secondary text), hairline #E8DED7 (borders), marigold #C9963A (tiny decorative accents only, never text), leaf green #5E7560 (botanical line art only). Status: success #25683F, warning #B45309, error #C62828.
Type: Cormorant Garamond semibold for page and section titles, event names and the couple's names; Inter for everything else; tabular figures for money; amounts in Indian format (₹1,25,000).
Shape: cards with 12px corners and a 1px hairline border, almost no shadow; 8px buttons; generous white space on an 8px grid.
Decoration: none on working screens. Thin single-line botanical drawings only on the landing page, login, guest invitation and empty states.
```

## Prompt 1: Landing page

**Format:** Web (desktop). Also make: mobile. **Mood:** ceremonial.

```text
Design the public landing page for "Make My Marriage", a wedding planning web app for Indian couples. Follow the project design system exactly. The page should feel premium, calm and trustworthy, with lots of white space and very little text.

Top navigation bar: on the left, the "MM" monogram in a thin circle with a small marigold dot, followed by the wordmark "Make My Marriage" in Cormorant Garamond. In the middle, three text links: Features, How it works, For guests. On the right, a ghost button "Log in" and a primary deep rose button "Plan your wedding".

Hero section, two columns. Left column: a large Cormorant Garamond headline "Every ceremony, every guest, every rupee. In one calm place.", one line of Inter body text below it "Plan your haldi, mehendi, sangeet, wedding and reception together with your family.", then a primary button "Plan your wedding" and a secondary button "See how it works". Right column: a clean product preview card floating on the ivory page, showing a mini dashboard: a list of five events (Haldi 12 Feb, Mehendi 12 Feb, Sangeet 13 Feb, Wedding 14 Feb, Reception 15 Feb) each with a thin rose RSVP progress bar, and one small stat "₹18,40,000 of ₹32,50,000 paid". Add one small single-line botanical drawing of a marigold stem in leaf green near the top-right corner of the hero.

Section 2, "Everything in one place": three equal columns, each with a thin outline icon, a short title and one line: "Events and tasks" / "Give every cousin a clear job for each event."; "Guests and RSVPs" / "One personal link per family, showing only their events."; "Money tracker" / "Every advance, payment and balance, with a full history."

Section 3, "Made for the whole family": three small cards side by side: "The couple" (sees everything), "Family managers" (run their own event), "Guests" (no login, just a link). Each card has a one-line description.

Section 4: a phone mockup showing a guest invitation with the names "Priya & Arjun" in serif and two event cards with Accept and Decline buttons, next to a short heading "Invitations your guests will love" and one line of text.

Simple footer with the wordmark, three links and "© 2027 Make My Marriage".

Avoid stock photos, gradients, gold effects and long paragraphs.
```

## Prompt 2: Login and sign-up

**Format:** Web (desktop). Also make: mobile. **Mood:** ceremonial.

```text
Design the login screen for "Make My Marriage", following the project design system.

Desktop layout split into two parts. Left part, about 45% of the width: an ivory panel with the "MM" monogram and wordmark at the top-left, a large Cormorant Garamond line in the middle "Plan together. Celebrate together.", one muted line below it "Your wedding, your family, one shared space.", and a delicate single-line botanical drawing of a rose stem and leaves in leaf green near the bottom-left corner.

Right part: a white card centered vertically, about 420px wide, with 12px corners and a hairline border. At the top of the card, a two-option segmented control: "Log in" (selected) and "Create account". Below it a serif heading "Welcome back". Then an Email field and a Password field with a show/hide eye icon, labels above each field. A small right-aligned link "Forgot password?". A full-width primary deep rose button "Log in". Under the button, small muted text: "Joining a family's wedding? Use the link in your invitation email."

Show one field in an error state as an example: the Password field with a red outline and helper text "That email and password don't match."

Keep it minimal: no social login buttons, no images of people, no extra marketing text.
```

**Mobile version:** "Create the mobile version: single column, monogram and the serif line at the top, the form below it, the botanical drawing small at the very bottom."

## Prompt 3: Admin dashboard home

**Format:** Web (desktop). Also make: mobile. **Mood:** working screen, no decoration. This screen sets the app shell every later screen reuses.

```text
Design the admin dashboard home of "Make My Marriage", a wedding planning app, following the project design system. The user is Priya, the bride, an admin. It should feel calm, organised and premium, like a private banking app with warmth.

Left sidebar, 248px, white with a hairline right border: the "MM" monogram and wordmark at the top; under it a wedding switcher showing "Priya & Arjun" and "12–15 Feb 2027 · Pune" with a small chevron; then navigation items with thin outline icons: Home (active, blush pill with rose text), Events, Tasks, Guests, Invitations, Money, Photos, Team, Settings. At the bottom: a small avatar, "Priya Sharma", and a muted "Admin" label.

Main area on the ivory background. Top bar: on the left, a Cormorant Garamond greeting "Good evening, Priya" with a marigold-tint chip "68 days to go" beside it; on the right, a search field and a primary deep rose button "Add" with a small chevron.

Row 1, four stat cards in a row: "Guests confirmed" 412 with "of 620 invited"; "Awaiting reply" 38 with "households"; "Open tasks" 17 with "5 due this week"; "Paid so far" ₹18,40,000 with "of ₹32,50,000 booked" and a thin rose progress bar. Numbers in large tabular Inter.

Row 2, two cards. Left card (two-thirds width) "Your events": five rows, one per event: Haldi (12 Feb, 10:00 AM, Sharma residence), Mehendi (12 Feb, 4:00 PM, Sharma residence), Sangeet (13 Feb, 7:00 PM, Leela Gardens), Wedding (14 Feb, 6:30 PM, Leela Gardens, with an accent chip "Main ceremony"), Reception (15 Feb, 7:30 PM, The Westin). Each row shows the event name in serif, the date and venue in muted text, a thin RSVP progress bar with "142 / 182", overlapping small avatars of its managers, and its open task count. Right card (one-third width) "Due soon": four payments, each with vendor name (Sharma Caterers, Studio Lens Photography, Bloom & Petal Decor, Tanishq), the balance in rupees right-aligned, and a due date chip, one of them a red "Overdue" chip.

Row 3, two cards. Left "Needs your attention": three rows with icons: "2 entries flagged by managers", "24 photos waiting for approval", "3 tasks overdue", each with a chevron. Right "Recent activity": five short lines like "Rahul added a payment of ₹50,000 to Bloom & Petal Decor · 2h ago".

No illustrations or decoration on this screen.
```

**Mobile version:** "Create the mobile version: top bar with the greeting and an Add button, stat cards in a 2 × 2 grid, then Your events and Due soon as stacked cards, and a bottom tab bar with Home, Events, Guests, Money, More."

## Prompt 4: Event detail

**Format:** Web (desktop). Also make: mobile (this is the screen family managers use most). **Mood:** working screen.

```text
Design the event detail screen for the Sangeet event, reusing the exact sidebar and top bar from the dashboard screen, with "Events" active in the sidebar. Follow the project design system.

Page header: a small breadcrumb "Events / Sangeet". Below it the title "Sangeet" in large Cormorant Garamond. One muted line of facts with small icons: "Sat, 13 Feb 2027 · 7:00 PM", "Leela Gardens, MG Road, Pune" with an "Open in Maps" link, and a neutral chip "Dress code: Indo-western". On the right of the header: overlapping avatars of two managers (Rahul, Neha) with "Managers" label, and a secondary button "Edit event".

Tabs under the header: Overview (selected, rose underline), Tasks 12, Guests 182, Bookings 6, Photos.

Overview content, two columns.
Left column (wider), card "Tasks": tasks grouped under three small headings Not started (3), In progress (4), Done (5). Each task row: a status circle, the title (e.g. "Confirm DJ and sound check time", "Order 300 welcome drinks", "Book dhol players"), the assignee's small avatar and name, and a due date; one task shows a red "Overdue" chip. A ghost button "Add task" at the bottom.
Right column, three stacked cards:
1. "RSVPs": a large number "486 people expected", then a thin segmented bar and a legend: Accepted 142 households, Declined 9, Awaiting 31.
2. "Money for this event": three lines with right-aligned tabular amounts: Booked ₹6,80,000, Paid ₹3,20,000, Balance ₹3,60,000, and a link "View bookings".
3. "Live stream": an empty state with a small YouTube icon, the text "No stream link yet" and a ghost button "Add YouTube link".

No decoration on this screen.
```

**Mobile version:** "Create the mobile version for a family manager: header with the event name and facts, tabs as a horizontally scrolling row, the Tasks list first with large tap targets, then the RSVP card. Hide the money card, since managers don't see totals."

## Prompt 5: Guest list with household panel

**Format:** Web (desktop). Also make: mobile. **Mood:** working screen.

```text
Design the Guests screen, reusing the sidebar and top bar from the dashboard with "Guests" active. Follow the project design system. The screen should handle a long list calmly.

Header: title "Guests" in Cormorant Garamond with a muted line "214 households · 620 people invited". On the right, a secondary button "Send invites" and a primary button "Add household".

Toolbar: a search field "Search families", then filter chips: All, Bride's side, Groom's side, a dropdown "All events", and a dropdown "Any RSVP".

Table on a white card. Columns: checkbox; Household (bold name like "Sharma family" with the contact name "Anil Sharma" in muted text below); Side (a small neutral chip "Bride" or "Groom"); Events (small round initial pills H, M, S, W, R, filled blush for invited events, outlined for not invited); People (number, tabular); RSVP (short text like "3 of 3 accepted" with a green chip, "Awaiting reply" with a neutral chip, or "1 declined"); Invite ("Sent 2 Jan" or "Not sent" in muted text); and a "⋯" menu. Show about ten rows with varied Indian family names (Sharma, Iyer, Kapoor, Deshmukh, Banerjee, Patel, Reddy, Khan, Fernandes, Gill).

The "Iyer family" row is selected (blush background) and a 440px side panel is open on the right. Panel header: "Iyer family" in serif with a close icon. Below: contact "Lakshmi Iyer · lakshmi@example.com · +91 98765 43210", side "Groom's side", default people 4. Section "Events": three rows (Haldi, Sangeet, Reception), each with the event name, a small people stepper (– 4 +), and an RSVP chip (Accepted / Awaiting reply / Declined) with a small text link "Set reply". The household receives ONE invitation covering all these events, so there is no per-event send button. Section "Invitation": the status "Sent 2 Jan", a read-only field with the household's single link, and three buttons: "Copy link", "Share on WhatsApp", and a ghost "Regenerate link" with muted helper text "The old link will stop working." Sticky footer: secondary "Edit" and a ghost red text button "Archive household".
```

**Mobile version:** "Create the mobile version: the table becomes a list of cards (family name, side chip, people, RSVP chip), filters collapse into one Filter button, and tapping a family opens the panel as a full-screen sheet."

## Prompt 6: Finance overview

**Format:** Web (desktop). Also make: mobile. **Mood:** working screen. This is where trust matters most: precise, quiet, easy to scan.

```text
Design the Money overview screen for admins, reusing the sidebar and top bar with "Money" active. Follow the project design system. It should feel as precise and trustworthy as a good banking app, with a touch of warmth.

Header: title "Money" in Cormorant Garamond. On the right, a primary button "Add booking". Tabs below: Overview (selected), Bookings, Vendors, Flags with a small red count badge "2".

Row 1, three stat cards: "Booked" ₹32,50,000 with "across 18 vendors"; "Paid" ₹18,40,000 with a thin rose progress bar and "57% of booked"; "Balance due" ₹14,10,000 with "Next: ₹1,50,000 on 20 Jan". Large tabular numbers in Indian format.

Row 2, two cards.
Left card (wider) "By category", with a small toggle at its top-right: "Category | Event". Six rows: Venue, Food and beverages, Photography, Decoration, Jewellery, Outfits. Each row: the name, a thin horizontal bar showing paid (deep rose) inside booked (blush), and right-aligned "₹3,20,000 / ₹6,80,000".
Right card "Who paid": a single thin stacked bar split into four soft tones, then four rows with a small color dot: Bride's family ₹8,10,000; Groom's family ₹7,20,000; Couple ₹2,60,000; Not set yet ₹50,000 (muted, with a small link "Assign").

Row 3, card "Upcoming payments": a table with columns Vendor, Booking, Event, Balance (right-aligned), Due date, and Status. Five rows, e.g. Sharma Caterers / Sangeet dinner, 300 guests / Sangeet / ₹1,50,000 / 20 Jan / orange chip "Due in 3 days"; Studio Lens Photography / Full wedding coverage / General / ₹2,00,000 / 10 Jan / red chip "Overdue". Each row ends with a ghost button "Add payment".

No decoration, no pie charts, no gradients.
```

**Mobile version:** "Create the mobile version: stat cards stacked, the category card as a simple list, and Upcoming payments as cards with the vendor name, balance and a status chip."

## Prompt 7: Guest invitation and RSVP page

**Format:** Mobile first. Also make: web. **Mood:** fully ceremonial. This is the screen guests remember.

```text
Design the personal invitation page a guest family opens from their link, as a mobile screen, following the project design system. No login, no app navigation. It should feel like an elegant printed invitation that has come to life: warm, refined, spacious, never flashy.

Ivory background. At the top, a small centered "MM" monogram.

Invitation card (white, 20px corners, generous padding): in small muted Inter "Dear Kapoor family,". Then centered, very large Cormorant Garamond "Priya & Arjun" with a small marigold ampersand. Below it "request the pleasure of your company" in muted italic-style serif, then "12 – 15 February 2027 · Pune". A thin marigold rule with a tiny dot in the center. One short welcome line: "We can't wait to celebrate with you." Delicate single-line botanical drawings (a rose stem and leaves in leaf green) in the top-left and bottom-right corners of the card.

Section heading "Your celebrations" in serif. Three event cards stacked:
1. Haldi · Fri, 12 Feb · 10:00 AM · Sharma residence, Koregaon Park, with an "Open in Maps" link and a chip "Dress code: Yellow". RSVP: a two-option segmented control "Joyfully accept" (selected, deep rose) and "Regretfully decline".
2. Sangeet · Sat, 13 Feb · 7:00 PM · Leela Gardens, already answered: a green chip "You're attending" and small muted text "Replies are final. To change, please contact the family."
3. Reception · Mon, 15 Feb · 7:30 PM · The Westin, with the same accept/decline control unselected, and a small muted line "Replies close 14 Feb, 7:30 AM". Also a small row with a play icon: "Watch live on 15 Feb".

A sticky bottom bar with a full-width primary button "Send my replies".

Below the events, a soft empty-state card "Photos" with a tiny botanical drawing and the text "Photos from each celebration will appear here."

Footer in small muted text: "Made with Make My Marriage".

Do not show any guest counts, bride/groom side, other guests or prices.
```

**Web version:** "Create the desktop version: the invitation card centered at about 640px wide, event cards in a single column below it, the reply button at the end of the list instead of a sticky bar."

## Review checklist and follow-up tweaks

Check every screen against this list before moving on. Fix one issue per follow-up prompt.

**Checklist**

- [ ] Page background is ivory, cards are white with a thin border, almost no shadows.
- [ ] Deep rose appears only on the one main button, the active nav item and small highlights.
- [ ] Serif only in titles and names; tables, buttons and forms are all Inter.
- [ ] Money is in Indian format (₹1,25,000), right-aligned in tables.
- [ ] Status chips have words, not just colors; error red looks different from the brand rose.
- [ ] Working screens have no illustrations; ceremonial screens have at most one or two thin line drawings.
- [ ] Nothing a guest shouldn't see (side, counts, money) appears on the invitation page.
- [ ] The sidebar and top bar match the dashboard exactly on every app screen.
- [ ] Text is short: no paragraph longer than two lines.

**Follow-up prompts for common problems**

| Problem | Follow-up prompt |
| --- | --- |
| Too much pink | "Reduce deep rose to only the primary button and the active nav item; use charcoal and white elsewhere." |
| Feels like a greeting card | "Remove the decorative elements from this screen and use more white space instead." |
| Serif creeping into the UI | "Use Inter for all table text, buttons, labels and form fields; keep Cormorant Garamond only for the page title." |
| Heavy shadows | "Replace card shadows with a 1px #E8DED7 border and no shadow." |
| Gold or gradient effects | "Remove all gradients and metallic effects; use flat colors from the design system." |
| Wrong number format | "Show all amounts in Indian rupee format like ₹1,25,000, right-aligned with tabular figures." |
| Shell drifted from dashboard | "Use exactly the same sidebar and top bar as the Dashboard screen." |
| Too cramped | "Increase spacing between cards to 24px and inside cards to 24px." |
| Generic placeholder text | "Replace placeholder text with realistic Indian wedding content: family names, event names and rupee amounts." |

**After batch 1:** once these seven look right, export the design system from Stitch again (it may have refined it) and share screenshots with me. I'll write batch 2 (events list, tasks, booking detail, vendors, flags, photo approval, team, settings, manager and photographer screens, emails and remaining states) to match what Stitch produced.
