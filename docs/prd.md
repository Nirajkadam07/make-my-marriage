# Make My Marriage — PRD (MVP)

Nov 6, 2026 · @Niraj

## Overview

Make My Marriage is a web app where a couple runs their multi-event Indian wedding from one dashboard: events, tasks, guests, invitations, expenses and photos.

**Problem.** A wedding spans 4–5 events with overlapping guest lists, many vendors and a lot of money. The bride and groom coordinate cousins and friends over phone calls and WhatsApp. Expenses go untracked, invites are hard to tailor per event, and guests rarely get photos back.

**MVP goals**

- Give the couple one place to see every event, task, guest and expense.
- Let family managers run their assigned event without seeing anything else.
- Send each household one personal invite showing only their events, and collect RSVPs.
- Keep a complete, tamper-evident record of every expense.
- Get approved photos to guests within 24 hours of each event.

**Context.** Built as a course project (Namaste AI) on the PERN stack. All third-party services must run on free tiers.

**Non-goals for MVP:** AI features, gift and shagun tracking, guest photo uploads, face recognition, WhatsApp API messaging, travel and accommodation, dietary preferences, a recent activity feed, global search, payments or monetization.

## Users and roles

Four roles, scoped per wedding workspace. Admins see everything; everyone else sees only what they are assigned.

| Role | Who | Login | Scope |
| --- | --- | --- | --- |
| Admin | Bride and groom | Yes | Whole wedding |
| Manager | Close family and friends | Yes | Only assigned event(s) |
| Photographer | Hired photographer | Yes | Upload photos only |
| Guest | Invited households | No, personal link | Only invited events |

A manager can manage several events, and one event can have several managers. A user can belong to more than one wedding workspace.

### Permission matrix

| Capability | Admin | Manager | Photographer | Guest |
| --- | --- | --- | --- | --- |
| Create, rename, delete events | Yes | No | No | No |
| Invite and assign managers | Yes | No | No | No |
| Create and assign tasks | Yes | No | No | No |
| See tasks | Yes | Yes (own event) | No | No |
| Update status of own tasks | Yes | Yes | No | No |
| Edit master guest list | Yes | No | No | No |
| Add guests to own event | Yes | Yes | No | No |
| See bride/groom side tag | Yes | Yes (own event) | No | No |
| Update RSVP on a guest's behalf | Yes | Yes (own event) | No | No |
| Send invitations | Yes | No | No | No |
| Add expense | Yes | Yes (own event) | No | No |
| Edit expense | Yes (logged) | No | No | No |
| Flag an expense as wrong | No (edits it directly) | Yes (own entries) | No | No |
| Clear a flag | Yes (logged) | No | No | No |
| See expense totals and "who paid" | Yes | No | No | No |
| Upload photos | Yes | No | Yes | No |
| Approve photos | Yes | No | No | No |
| View and download approved photos | Yes | Yes (own event) | No | Yes (invited events) |
| Submit RSVP | No | No | No | Yes, once |
| Send thank-you message | Yes | No | No | No |

## Functional requirements

Ten modules make up the MVP. IDs (FR-x.y) are for referencing in tickets.

### 1. Workspace and authentication

- **FR-1.1** A user signs up with email and password and creates a wedding workspace, becoming its first admin.
- **FR-1.2** The first admin invites the partner by email as the second admin. Both admins have equal rights.
- **FR-1.3** Admins invite managers and the photographer by email. The invitee sets a password and joins the workspace.
- **FR-1.4** Every API request is checked against the user's role and event assignments in that workspace.
- **FR-1.5** Users can reset a forgotten password through a short-lived emailed link.
- **FR-1.6** Invite links for the partner, managers and the photographer expire after 7 days. Admins can resend them.

### 2. Events

- **FR-2.1** A new workspace starts with five default events: Haldi, Mehendi, Sangeet, Main Ceremony, Reception.
- **FR-2.2** Admins can add, rename and delete events.
- **FR-2.3** Event fields: name, date, start time, venue name, venue address, map link, dress code, YouTube live stream link (optional).
- **FR-2.4** Deleting an event archives it. Its expenses stay in all reports and the audit log.
- **FR-2.5** Admins assign one or more managers to each event.
- **FR-2.6** When an event's date, time or venue changes, admins can email an "updated details" notice to its invited households.
- **FR-2.7** Admins can remove a manager from an event. That manager's open tasks must be reassigned, and their expenses keep their name as "added by".

### 3. Task management

- **FR-3.1** Admins create tasks under an event: title, description, assignee (a manager of that event or an admin), due date.
- **FR-3.2** Task status is one of Not started, In progress, Done.
- **FR-3.3** Managers see all tasks in their events but update only their own. Admins see all tasks, filterable by event, assignee and status.
- **FR-3.4** The assignee gets an email when a task is assigned.

### 4. Guest management

- **FR-4.1** Guests are stored as households, e.g. "Sharma family", with a contact name, email (optional), phone (optional) and expected headcount.
- **FR-4.2** Headcount is set by admins or managers. Guests never enter it.
- **FR-4.3** Each household carries a Bride side or Groom side tag, shown to admins and managers only.
- **FR-4.4** Each household is mapped to the events it is invited to.
- **FR-4.5** Admins edit the master list. Managers can add households to their own event and view that event's guest list. To avoid adding a family twice, they can search all households by name, seeing only the name and side.
- **FR-4.6** Each event shows invited households, total expected headcount, and RSVP counts (accepted, declined, pending).

### 5. Invitations and RSVP

- **FR-5.1** Each household gets one unique, unguessable link that shows only its invited events.
- **FR-5.2** The invite uses one fixed template showing the couple's names, the dates, the city (optional) and, per event: name, date, time, venue, map link, dress code.
- **FR-5.3** Admins send invites by email, individually or in bulk. When the daily email limit is reached, the rest are listed so the admin can send them the next day.
- **FR-5.4** Each household has a "Copy link" button and a "Share on WhatsApp" button (a free `wa.me` link with pre-filled text) for guests without email.
- **FR-5.5** Guests accept or decline each event separately.
- **FR-5.6** A guest's RSVP is final once submitted. Admins and managers (own event) can still change it on their behalf.
- **FR-5.7** RSVP for an event closes 36 hours before that event starts. After that, the link shows the RSVP as closed. An event with no date yet shows "Date to be announced" and can't be answered. Admins and managers (own event) can record a reply at any time.
- **FR-5.8** The guest page never shows the side tag, headcount, or other guests.
- **FR-5.9** Admins can regenerate a household's link, which immediately invalidates the old one.
- **FR-5.10** If a household is added to another event after replying, they can RSVP to the new event. Earlier answers stay locked.

### 6. Finance tracker

- **FR-6.1** Expense fields: vendor, category, event (or "General" for whole-wedding spends), total contract amount, amount paid, balance due (computed), next due date, payment mode, transaction date, receipt upload, note.
- **FR-6.2** Categories ship with defaults (Photography, Food and beverages, Jewellery, Decoration, Venue, Outfits, Gifts, Other). Admins can add more.
- **FR-6.3** Managers can add expenses only to their own event. They cannot edit or delete them.
- **FR-6.4** Every expense automatically stores who added it and when.
- **FR-6.5** "Who paid" (Bride's family, Groom's family, Couple, Other) is set by admins only and hidden from managers.
- **FR-6.6** Admins can edit any expense. Every edit writes an audit log entry: field, old value, new value, who, when.
- **FR-6.7** Expenses are never hard-deleted. Admins can void an entry with a reason, e.g. a duplicate. A voided entry stops counting in totals, stays visible greyed out, and the audit log records who voided it and when.
- **FR-6.8** A manager can flag their own entry as wrong with a reason. Admins see flagged entries in a queue and correct them, or dismiss the flag with a reason if the entry was right. Either way the audit log records it.
- **FR-6.9** Admins see totals and breakdowns by category, by event and by who paid, plus a list of upcoming balances.
- **FR-6.10** Admins get an email reminder from 3 days before a vendor balance due date.
- **FR-6.11** Managers never see totals, other events' expenses, or "who paid".

### 7. Photo sharing

- **FR-7.1** Each event has one album.
- **FR-7.2** Admins and the photographer upload photos in bulk to an event album.
- **FR-7.3** Uploads start as Pending. Only admin-approved photos are visible to guests.
- **FR-7.4** Guests see albums only for events they were invited to, through their personal link.
- **FR-7.5** Guests can download one photo or the whole album as a zip.
- **FR-7.6** Photos are compressed for viewing; the uploaded file is kept for download. Images over 10 MB are resized before upload.
- **FR-7.7** Target: approved photos available within 24 hours of the event ending.
- **FR-7.8** Each album holds at most 300 photos, so total storage stays inside the free tier.
- **FR-7.9** Photographers see only their own uploads. Managers see only approved photos of their events.

### 8. Live streaming

- **FR-8.1** Admins paste a YouTube link per event. Guests invited to that event see the stream embedded on their page.

### 9. Post-wedding

- **FR-9.1** After the last event, admins can send one thank-you email to every invited household, with a link to their photo albums. The daily email limit can spread this over several days.

### 10. Admin dashboard home

- **FR-10.1** The admin home screen shows upcoming events, pending tasks by event, overdue tasks, RSVP counts, people invited and confirmed, total spent, upcoming vendor balances, flagged entries and photos waiting for approval.

## Key user flows

Four flows cover the MVP. Three run in a straight line; the expense flow branches, so it is drawn.

**Setup (admin)**

1. Bride or groom signs up and creates the wedding workspace.
2. Invites the partner as the second admin.
3. Edits the five default events: dates, venues, map links, dress codes.
4. Invites managers and assigns each to one or more events.
5. Creates tasks under each event and assigns them to that event's managers.

**Invitation and RSVP**

1. Admins or managers add households, with headcount, side tag and invited events.
2. Admin sends invites by email, or copies the link or shares it on WhatsApp.
3. Guest opens their personal link and sees only their events.
4. Guest accepts or declines each event once, until 36 hours before that event.
5. Admins and managers track RSVP counts and update phone replies.

**Photos**

1. Photographer or admin uploads the event's photos to its album.
2. Admin approves photos, ideally within 24 hours of the event.
3. Invited guests view and download them from their personal link.
4. After the wedding, the thank-you email links back to the albums.

**Expense**

&#91;embedded content: expense flow · 5 steps, 1 decision\]

Managers can only add. Any fix goes through an admin edit, which writes the audit log, and only admins record who paid.

## Data model overview

Eighteen PostgreSQL tables, described in [database-design.md](database-design.md) and defined in `schema.prisma`. This PRD's "expense" is stored as a **booking** (what was agreed with a vendor) plus its **payments** (each time money moves), so "total contract amount" and "next due date" belong to the booking, and "amount paid", payment mode, transaction date, receipt and "who paid" belong to payments.

Guest access never touches `users`: the server looks up the household by `invite_token` and serves only its own invitations and their events' approved photos.

## Non-functional requirements and stack

PERN stack, every external service on a free tier. Free-tier limits change often, so check each one before building.

| Layer | Choice | Notes |
| --- | --- | --- |
| Language | TypeScript, frontend and backend | Zod schemas shared between client and server |
| Frontend | React + Vite, Tailwind CSS, shadcn/ui | TanStack Query for data, React Hook Form + Zod for forms, React Router |
| Backend | Node.js + Express | Runs as serverless functions on Vercel |
| Hosting | Vercel Hobby, frontend and backend | Free for non-commercial use; no always-on server |
| Database | PostgreSQL on Neon | Use the pooled connection string for serverless |
| ORM | Prisma | Typed queries, migrations, transactions |
| Photo and receipt storage | Cloudinary | Signed direct uploads from the browser; built-in archive for album zips |
| Email | Nodemailer over Gmail SMTP | Needs no domain. About 500 emails a day, so bulk email stops at 400 and defers the rest; can move to Resend once there is a domain |
| Scheduled jobs | Vercel Cron | Hobby runs once a day, within the hour; used for due-date reminders. RSVP cutoff is checked at request time |
| Maps | Google Maps search URL built from the address | No API key or paid API |
| Live stream | Unlisted YouTube link, embedded by video ID | No infrastructure |

**Security**

- Passwords hashed with bcrypt; sessions via JWT in httpOnly cookies.
- Role and event checks on the server for every request, never only in the UI.
- Invite tokens: at least 128 bits of randomness, not sequential IDs.
- Rate limiting on guest-link endpoints to block token guessing.
- Uploads restricted to images and PDFs, with a size limit.

**Data integrity**

- Expenses and the audit log are never hard-deleted.
- Expense edits and their audit log entry are written in one database transaction.

**Usability**

- Guest pages are mobile-first, since most guests open links on phones.
- Guest pages load without login and work on slow connections.
- Dates and times shown in IST; amounts in ₹ with Indian number formatting (₹1,25,000).

**Quality and delivery**

- One repo with `client/`, `server/` and `shared/` (types and Zod schemas).
- Automated tests for permission checks and expense audit logic (Vitest + Supertest).
- GitHub Actions runs lint, type-check and tests on every push.
- A seed script creates a demo wedding with events, guests, tasks and expenses.
- No real-time updates in v1; a page refresh shows new data.

## Future scope and settled questions

**Future scope (post-MVP)**

- Gift and shagun tracking
- Guest photo uploads
- Face recognition ("photos I'm in")
- WhatsApp API messaging for invites and reminders
- Travel and accommodation for outstation guests
- Dietary preferences
- Recent activity feed on the dashboard
- Global search across events, guests and vendors
- AI features, e.g. drafting invitation and thank-you text, suggesting an expense category from its description

**Settled questions**

- Admins and managers can record a late reply after the 36-hour cutoff; guests can't.
- The due-date reminder starts 3 days before.
- Photographers see only their own uploads.
- The photo limit is 300 per event album.
