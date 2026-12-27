# Make My Marriage — API Design (MVP)

Dec 6, 2026 · @Niraj

## Conventions

A JSON REST API at `/api/v1`, authenticated by httpOnly cookies. These rules apply to every endpoint.

| Topic | Rule |
| --- | --- |
| Base URL | `https://<app-domain>/api/v1`. Frontend and API share one domain on Vercel, so no CORS setup is needed in production |
| Versioning | Breaking changes go to `/api/v2`; additive changes (new fields, new endpoints) stay in v1 |
| Auth | `access_token` and `refresh_token` cookies, sent automatically by the browser. No `Authorization` header |
| Content type | Requests and responses are `application/json`, except the zip redirect |
| Field names | camelCase in JSON (`startsAt`, `totalPaise`), matching Prisma models |
| IDs | UUID strings |
| Money | Integer paise as a JSON number: `4000050` = ₹40,000.50. Field names end in `Paise` |
| Calendar dates | `"2027-02-14"` (payment date, due date) |
| Timestamps | ISO 8601 in UTC: `"2027-02-14T13:30:00.000Z"`. The frontend shows IST |
| Empty values | Optional fields are sent as `null`, never left out |
| Validation | Every body and query string is checked with a shared Zod schema; unknown fields are rejected |

**Path shorthand used in this doc**

- `W` = `/api/v1/weddings/{weddingId}`
- `E` = `W/events/{eventId}`

**Access legend:** A = admin, M = manager of that event, P = photographer, G = guest token, Any = any logged-in user, Public = no login.

## Responses and errors

Every success is wrapped in `data`; every failure in `error`. The frontend checks the HTTP status, then reads one of the two.

**Success**

```json
{ "data": { "id": "6f1c…", "name": "Haldi" } }
```

**List**

```json
{ "data": [ … ], "meta": { "page": 1, "limit": 50, "total": 132 } }
```

**Error**

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Some fields are invalid.",
    "details": { "fields": { "amountPaise": "Must be greater than 0" } }
  }
}
```

`message` is safe to show the user. `details` is optional and differs by code.

**Status codes**

| Status | When |
| --- | --- |
| 200 OK | Read or update succeeded |
| 201 Created | A new record was created; body holds it |
| 202 Accepted | Bulk email accepted; the body lists what was sent and what is deferred |
| 204 No Content | Succeeded with nothing to return (logout, delete) |
| 302 Found | Zip download redirect |
| 400 Bad Request | Validation failed |
| 401 Unauthorized | Not logged in, or access token expired |
| 403 Forbidden | Logged in and a member, but this role can't do this |
| 404 Not Found | Doesn't exist, or the user isn't a member of that wedding |
| 409 Conflict | Stale edit or duplicate |
| 410 Gone | Member invite link expired or revoked |
| 422 Unprocessable | Request is valid but breaks a business rule |
| 429 Too Many Requests | Rate limit hit; `Retry-After` header says when to retry |
| 500 Internal Error | Bug; logged on the server, generic message to the user |

**Error codes**

| Code | Status | Meaning |
| --- | --- | --- |
| VALIDATION\_FAILED | 400 | Body or query failed Zod; `details.fields` lists each problem |
| UNAUTHENTICATED | 401 | No valid access token; client should call refresh |
| SESSION\_EXPIRED | 401 | Refresh token invalid or reused; client goes to login |
| INVALID\_CREDENTIALS | 401 | Wrong email or password (never says which) |
| FORBIDDEN | 403 | Role not allowed |
| NOT\_FOUND | 404 | Record missing, archived, or outside the user's wedding |
| STALE\_UPDATE | 409 | `updatedAt` didn't match; `details.current` holds the latest record |
| ALREADY\_EXISTS | 409 | e.g. vendor name or category already in this wedding, or everyone has already been thanked |
| INVITE\_EXPIRED | 410 | Member invite link expired or revoked |
| TOKEN\_INVALID | 400 | Password reset token missing, used or expired |
| RSVP\_CLOSED | 422 | Within 36 hours of the event |
| RSVP\_ALREADY\_SUBMITTED | 422 | Guest already answered this event |
| PHOTO\_LIMIT\_REACHED | 422 | Album is at its photo cap |
| MANAGER\_HAS\_OPEN\_TASKS | 422 | Reassign open tasks before removing a manager or admin; `details.taskIds` lists them |
| RULE\_VIOLATION | 422 | Any other business rule; `details.rule` names it (table below) |
| RATE\_LIMITED | 429 | Too many requests |
| INTERNAL | 500 | Unexpected error |

**Rules behind `RULE_VIOLATION`**

```json
{ "error": { "code": "RULE_VIOLATION", "message": "This booking is voided.", "details": { "rule": "BOOKING_VOIDED" } } }
```

| `details.rule` | When |
| --- | --- |
| LAST\_ADMIN | Removing the wedding's only admin |
| INVITE\_EMAIL\_MISMATCH | The logged-in user's email isn't the one the member invite was sent to |
| NOT\_A\_MANAGER | Setting someone as an event's manager who isn't a MANAGER member |
| ASSIGNEE\_NOT\_ALLOWED | The task's assignee is neither a manager of that event nor an admin |
| GUEST\_ALREADY\_REPLIED | Removing a household from an event it has already answered |
| EVENTS\_NOT\_FINISHED | Sending thank-yous before the last event has started, or while no event has a date |
| BOOKING\_VOIDED | Changing, flagging or voiding a voided booking, or adding or changing its payments |
| PAYMENT\_VOIDED | Changing, flagging or voiding a voided payment |
| ALREADY\_FLAGGED | Flagging an entry that is already flagged |
| NOT\_FLAGGED | Dismissing a flag on an entry that has none |
| PHOTO\_OUTSIDE\_EVENT | A `publicId` isn't inside this event's folder |

Users outside a wedding get `NOT_FOUND` rather than `FORBIDDEN`, so nobody can learn which wedding IDs exist.

## Lists, concurrency and idempotency

Three cross-cutting rules: how lists page, how simultaneous edits are caught, and how repeated clicks stay harmless.

### Lists

- `?page=1&limit=50`. `limit` defaults to 50, maximum 200.
- `?sort=field` ascending, `?sort=-field` descending. Each list names the fields it allows.
- Filters are plain query parameters, e.g. `?status=PENDING`, `?eventId=…`, `?side=BRIDE`.
- Archived and voided records are hidden unless `?includeArchived=true` or `?includeVoided=true` (admins only).

### Concurrent edits (optimistic locking)

Every `PATCH` body must include the `updatedAt` the client last saw. Every other field is optional; only the fields sent are changed:

```json
{ "updatedAt": "2027-01-10T08:15:00.000Z", "totalPaise": 32000000 }
```

The server updates only if the row's `updatedAt` still matches, in one statement (`UPDATE … WHERE id = $1 AND updated_at = $2`). If no row matched, it returns `409 STALE_UPDATE` with the current record in `details.current`, and the UI shows "Someone else changed this. Reload?"

### Repeated requests (idempotency)

| Action | Repeat behaviour |
| --- | --- |
| Send invites | Households emailed in the last 10 minutes are skipped and listed in `skipped` |
| Guest RSVP | Same answer again returns 200 with no change; a different answer returns `RSVP_ALREADY_SUBMITTED` |
| Thank-you email | Sent once per household; when everyone with an email has been thanked, a repeat returns `409 ALREADY_EXISTS` unless `?resend=true` |
| Refresh | A token replaced in the last 30 seconds is still accepted, so two tabs refreshing together don't log the user out |
| Create (POST) | Not deduplicated; the UI disables the submit button while a request is in flight |

### Bulk email

Invitations, event updates and thank-yous share one result shape, because the email account has a daily limit:

```json
{ "data": { "sent": ["…"], "skipped": ["…"], "noEmail": ["…"], "deferred": ["…"], "dailyLimitReached": false } }
```

- All lists hold household ids. `skipped` were emailed too recently or already thanked. `noEmail` need the link or WhatsApp.
- One request sends at most 50 emails; the rest come back in `deferred`. The client calls again with the deferred ids until `deferred` is empty or `dailyLimitReached` is true.
- When `dailyLimitReached` is true, the admin sends the deferred households the next day. The limit counts all emails in the last 24 hours, and bulk email stops at 400 so password resets and member invites still go out.

## Auth

Seven endpoints under `/api/v1/auth`. Login and refresh set cookies; nothing token-related appears in a JSON body.

| Method | Path | Access | Rate limit |
| --- | --- | --- | --- |
| POST | /auth/signup | Public | 5 / min / IP |
| POST | /auth/login | Public | 10 / min / IP |
| POST | /auth/refresh | Refresh cookie | 30 / min / IP |
| POST | /auth/logout | Any | — |
| POST | /auth/forgot-password | Public | 3 / min / IP |
| POST | /auth/reset-password | Reset token | 10 / min / IP |
| GET | /auth/me | Any | — |

**POST /auth/signup** → 201, sets cookies

```json
// request
{ "name": "Priya Sharma", "email": "priya@example.com", "password": "••••••••" }
// response
{ "data": { "user": { "id": "…", "name": "Priya Sharma", "email": "priya@example.com" } } }
```

Password: at least 8 characters. An email already in use returns `409 ALREADY_EXISTS`.

**POST /auth/login** → 200, sets cookies. Body `{ "email", "password" }`. Wrong details return `401 INVALID_CREDENTIALS`.

**POST /auth/refresh** → 204, sets a new cookie pair. A reused refresh token returns `401 SESSION_EXPIRED` and revokes all of that user's sessions. Exception: a token replaced by rotation less than 30 seconds ago gets a new pair instead. Tokens revoked by logout or password reset get no grace period.

The client runs only one refresh at a time: requests that get a 401 while a refresh is running wait for it, then retry once.

**POST /auth/logout** → 204, clears cookies.

**POST /auth/forgot-password** → always 204, whether or not the email exists. Body `{ "email" }`.

**POST /auth/reset-password** → 204. Body `{ "token", "newPassword" }`. Logs the user out everywhere.

**GET /auth/me** → 200

```json
{
  "data": {
    "user": { "id": "…", "name": "Priya Sharma", "email": "priya@example.com" },
    "weddings": [
      { "id": "…", "name": "Priya & Arjun", "role": "ADMIN", "eventIds": null },
      { "id": "…", "name": "Rohan & Meera", "role": "MANAGER", "eventIds": ["…"] }
    ]
  }
}
```

The frontend calls this on load to decide which pages and menus to show. `eventIds` lists a manager's assigned events; it is `null` for admins and photographers.

## Weddings, members and dashboard

Creating a wedding makes the caller its first admin and seeds five events and eight categories in one transaction.

| Method | Path | Access | Returns |
| --- | --- | --- | --- |
| POST | /weddings | Any | 201 wedding |
| GET | W | A, M, P | 200 wedding |
| PATCH | W | A | 200 wedding |
| GET | W/dashboard | A | 200 summary |
| GET | W/members | A | 200 list of members |
| DELETE | W/members/{userId} | A | 204 |
| GET | W/invites | A | 200 list of pending invites |
| POST | W/invites | A | 201 invite |
| DELETE | W/invites/{inviteId} | A | 204, revokes it |
| GET | /invites/{token} | Public | 200 invite preview |
| POST | /invites/{token}/accept | Any, or Public with name + password | 200 membership |

**POST /weddings**

```json
// request
{ "name": "Priya & Arjun", "brideName": "Priya", "groomName": "Arjun", "city": "Pune", "welcomeMessage": null }
// response 201
{ "data": { "id": "…", "name": "Priya & Arjun", "brideName": "Priya", "groomName": "Arjun",
            "city": "Pune", "welcomeMessage": null, "dateRange": null, "updatedAt": "…" } }
```

`city` is optional. `dateRange` is `{ "from", "to" }` in IST, computed from the earliest and latest dated event, or `null` while no event has a date.

**POST W/invites**

```json
{ "email": "rahul@example.com", "role": "MANAGER", "eventIds": ["<haldi id>"] }
```

`eventIds` is required for managers and must be empty for other roles. The invitee gets an email with a link to `/join/{token}`.

**GET /invites/{token}** shows the invite page: wedding name, role, who invited, and whether the email already has an account. Expired or revoked links return `410 INVITE_EXPIRED`.

**POST /invites/{token}/accept.** A logged-in user whose email matches sends an empty body; a different email returns `422 RULE_VIOLATION` (`INVITE_EMAIL_MISMATCH`). A new user sends `{ "name", "password" }`; the account is created and cookies are set. Either way, the membership and event assignments are created.

**DELETE W/members/{userId}.** A manager or admin with open tasks returns `422 MANAGER_HAS_OPEN_TASKS`; reassign first. Removing the last admin returns `422 RULE_VIOLATION` (`LAST_ADMIN`).

**GET W/dashboard**

```json
{
  "data": {
    "upcomingEvents": [{ "id": "…", "name": "Haldi", "startsAt": "…", "venueName": "Sharma residence",
                         "managers": [{ "id": "…", "name": "Rahul" }], "openTasks": 2 }],
    "tasks": { "notStarted": 12, "inProgress": 5, "done": 30, "overdue": 3, "dueThisWeek": 5 },
    "guests": { "households": 214, "householdsPending": 38, "peopleInvited": 620, "peopleAccepted": 412 },
    "rsvp": [{ "eventId": "…", "accepted": 40, "declined": 3, "pending": 18, "peopleInvited": 230, "peopleAccepted": 152 }],
    "finance": { "bookedPaise": 250000000, "paidPaise": 120000000, "balancePaise": 130000000 },
    "attention": { "flaggedEntries": 2, "photosPending": 24 },
    "dueSoon": [{ "bookingId": "…", "title": "Sangeet dinner, 300 guests", "vendor": "Sharma Caterers",
                  "event": { "id": "…", "name": "Sangeet" }, "balancePaise": 15000000, "nextDueDate": "2027-01-20" }]
  }
}
```

- `openTasks`, `overdue` and `dueThisWeek` count tasks that aren't Done. Overdue means the due date is before today; `dueThisWeek` covers today and the next 6 days, both in IST.
- **Counting people.** Headcount is per event, so wedding-wide people counts take each household once, at its largest event headcount. `peopleAccepted` does the same over accepted events only. `householdsPending` counts households with at least one unanswered event.
- `dueSoon` lists unvoided bookings with a balance that are overdue or due in the next 30 days, soonest first. `event` is `null` for General. The daily reminder email uses its own 3-day window.

## Events and tasks

Managers see only their assigned events; every other event is a 404 for them.

| Method | Path | Access | Returns |
| --- | --- | --- | --- |
| GET | W/events | A, M (own), P | 200 list, sorted by `sortOrder` |
| POST | W/events | A | 201 event |
| GET | E | A, M, P | 200 event with managers |
| PATCH | E | A | 200 event |
| DELETE | E | A | 204, archives it |
| PUT | E/managers | A | 200 manager list |
| POST | E/notify-update | A | 202 bulk email result |
| GET | E/tasks | A, M | 200 list |
| POST | E/tasks | A | 201 task |
| PATCH | W/tasks/{taskId} | A, M (own task) | 200 task |
| DELETE | W/tasks/{taskId} | A | 204 |
| GET | W/tasks | A, M | 200 tasks across events (M: all tasks in own events) |

**Event object**

```json
{
  "id": "…", "name": "Sangeet", "startsAt": "2027-02-13T13:30:00.000Z",
  "venueName": "Leela Gardens", "venueAddress": "MG Road, Pune",
  "mapUrl": "https://www.google.com/maps/search/?api=1&query=Leela%20Gardens%20Pune",
  "dressCode": "Indo-western", "streamUrl": null, "sortOrder": 3,
  "managers": [{ "id": "…", "name": "Rahul" }], "archivedAt": null, "updatedAt": "…"
}
```

If `mapUrl` is empty but `venueAddress` is set, the server builds the Google Maps search link. `streamUrl` must be a YouTube URL; the server stores the video ID it extracts.

**PUT E/managers** replaces the whole manager list: `{ "userIds": ["…", "…"] }`. Each user must be a MANAGER member, otherwise `422 RULE_VIOLATION` (`NOT_A_MANAGER`). Removing someone with open tasks in this event returns `422 MANAGER_HAS_OPEN_TASKS`.

**POST E/notify-update** emails invited, non-archived households with an email address. Body `{ "note": "Venue changed due to rain", "householdIds": […] }`, both optional. Send `householdIds` to retry deferred households. `skipped` is always empty here.

**Tasks**

- Create: `{ "title", "description", "assigneeId", "dueDate" }`. The assignee must manage this event or be an admin, otherwise `422 RULE_VIOLATION` (`ASSIGNEE_NOT_ALLOWED`).
- Filters: `?status=`, `?assigneeId=`, `?eventId=` (on W/tasks), `?sort=dueDate`.
- Managers see every task in their events but may update only their own. Their PATCH may change only `status`; any other field, or someone else's task, returns `403 FORBIDDEN`.
- Admins may PATCH every field, including the assignee.

## Guests and invitations

Admins manage the master list of households; managers work through their event's guest list.

| Method | Path | Access | Returns |
| --- | --- | --- | --- |
| GET | W/households | A | 200 list |
| POST | W/households | A | 201 household |
| GET | W/households/{hid} | A | 200 household with its invitations |
| PATCH | W/households/{hid} | A | 200 household |
| DELETE | W/households/{hid} | A | 204, archives it |
| POST | W/households/{hid}/regenerate-link | A | 200 `{ inviteUrl }` |
| GET | E/guests | A, M | 200 event guest list + totals |
| GET | E/guests/search | A, M | 200 households not yet in this event |
| POST | E/guests | A, M | 201 invitation (new or existing household) |
| PATCH | E/guests/{hid} | A, M | 200 invitation |
| DELETE | E/guests/{hid} | A | 204, removes the household from this event if it hasn't replied |
| POST | W/invitations/send | A | 200 bulk email result |
| POST | W/thank-you | A | 202 bulk email result |

**Household object** (admins and managers only; guests never see `side`)

```json
{
  "id": "…", "name": "Sharma family", "contactName": "Anil Sharma",
  "email": "anil@example.com", "phone": "+919876543210", "defaultHeadcount": 4,
  "side": "BRIDE", "inviteUrl": "https://<app>/invite/Xk2p…",
  "whatsappUrl": "https://wa.me/919876543210?text=…", "lastInvitedAt": null, "updatedAt": "…"
}
```

**POST W/households** accepts the events in the same call:

```json
{ "name": "Sharma family", "side": "BRIDE", "defaultHeadcount": 4, "email": "anil@example.com",
  "phone": "+919876543210", "events": [{ "eventId": "…" }, { "eventId": "…", "headcount": 2 }] }
```

An event without `headcount` uses `defaultHeadcount`. Filters on the list: `?side=`, `?eventId=`, `?rsvpStatus=`, `?q=` (name search). `rsvpStatus` matches households with at least one event in that status, or only the given event when combined with `eventId`.

**GET W/households** returns each household with its `invitations`, one per event, so the list can show events and replies without extra calls. `meta.totals.peopleInvited` counts people across every household that matches the filters:

```json
{ "data": [
    { "id": "…", "name": "Sharma family", "…": "…",
      "invitations": [{ "householdId": "…", "eventId": "…", "headcount": 4, "rsvpStatus": "ACCEPTED", "…": "…" }] }
  ],
  "meta": { "page": 1, "limit": 50, "total": 214, "totals": { "peopleInvited": 620 } } }
```

**POST E/guests (manager adding to their event)**

- Existing household: `{ "householdId": "…", "headcount": 3 }`
- New household: the same fields as POST W/households, without `events`; it is invited to this event only.

**GET E/guests/search?q=shar** helps managers find a household that already exists instead of adding it twice. It searches every household in the wedding by name, leaves out archived ones and those already in this event, and returns at most 20 matches. `q` needs at least 2 characters.

```json
{ "data": [{ "id": "…", "name": "Sharma family", "side": "BRIDE" }] }
```

**GET E/guests**

```json
{ "data": [
    { "householdId": "…", "eventId": "…", "name": "Sharma family", "side": "BRIDE", "headcount": 4,
      "rsvpStatus": "ACCEPTED", "respondedAt": "…", "respondedBy": "GUEST", "updatedAt": "…" }
  ],
  "meta": { "page": 1, "limit": 50, "total": 61,
            "totals": { "accepted": 40, "declined": 3, "pending": 18, "peopleInvited": 230, "peopleAccepted": 152 } } }
```

`accepted`, `declined` and `pending` count households; the `people` totals add up headcounts for this event.

**PATCH E/guests/{hid}** `{ "updatedAt": "…", "headcount": 5 }` or `{ "updatedAt": "…", "rsvpStatus": "ACCEPTED" }`. Staff can set RSVP even after the guest answered or the 36-hour cutoff passed; the change records who made it.

**DELETE E/guests/{hid}** returns `422 RULE_VIOLATION` (`GUEST_ALREADY_REPLIED`) once the household has answered.

**POST W/invitations/send** `{ "householdIds": […] }` or `{ "all": true }`, answered with the bulk email result. `all` means every household never invited by email, so repeating it the next day continues where the limit stopped it. To send an invitation again, pass its household id; households emailed in the last 10 minutes are `skipped`.

**POST W/thank-you** `{ "message": "…", "householdIds": […] }`, both optional. Allowed once the last dated event has started (`EVENTS_NOT_FINISHED` before that). Without `householdIds` it goes to every household not yet thanked. `?resend=true` includes households already thanked, except those emailed in the last 10 minutes; pass the deferred ids to continue a resend.

## Finance

Vendors are admin-managed; bookings and payments can be added by managers for their own event. Every create, edit, flag, cleared flag and void writes the audit log in the same transaction.

| Method | Path | Access | Returns |
| --- | --- | --- | --- |
| GET | W/categories | A, M | 200 list |
| POST | W/categories | A | 201 category |
| GET | W/vendors | A, M | 200 list (name, phone, default category) |
| POST | W/vendors | A | 201 vendor |
| PATCH | W/vendors/{vid} | A | 200 vendor |
| DELETE | W/vendors/{vid} | A | 204, archives it |
| POST | W/vendors/{vid}/restore | A | 200 vendor, no longer archived |
| GET | W/bookings | A, M | 200 list; managers get own events only |
| POST | W/bookings | A, M (own event) | 201 booking |
| GET | W/bookings/{bid} | A, M (own event) | 200 booking with payments |
| PATCH | W/bookings/{bid} | A | 200 booking |
| POST | W/bookings/{bid}/void | A | 200 booking |
| POST | W/bookings/{bid}/flag | M (own entry) | 200 booking |
| POST | W/bookings/{bid}/dismiss-flag | A | 200 booking |
| POST | W/bookings/{bid}/payments | A, M (own event) | 201 payment |
| PATCH | W/payments/{pid} | A | 200 payment |
| POST | W/payments/{pid}/void | A | 200 payment |
| POST | W/payments/{pid}/flag | M (own entry) | 200 payment |
| POST | W/payments/{pid}/dismiss-flag | A | 200 payment |
| GET | W/bookings/{bid}/audit | A | 200 audit entries, oldest first |
| GET | W/finance/flags | A | 200 flagged bookings and payments |
| GET | W/finance/summary | A | 200 totals and breakdowns |

**Booking object (admin view)**

```json
{
  "id": "…", "title": "Sangeet dinner, 300 guests",
  "vendor": { "id": "…", "name": "Sharma Caterers" },
  "eventId": "…", "categoryId": "…",
  "totalPaise": 30000000, "paidPaise": 15000000, "balancePaise": 15000000,
  "nextDueDate": "2027-02-10",
  "addedBy": { "id": "…", "name": "Rahul" },
  "flag": null, "void": null, "updatedAt": "…",
  "payments": [
    { "id": "…", "amountPaise": 5000000, "paidOn": "2027-01-10", "mode": "UPI",
      "payer": "GROOM_FAMILY", "receiptUrl": "https://res.cloudinary.com/…", "note": null,
      "addedBy": { "id": "…", "name": "Rahul" }, "flag": null, "void": null, "updatedAt": "…" }
  ]
}
```

`paidPaise` and `balancePaise` are computed from unvoided payments. `flag` and `void`, when set, are `{ "at", "by", "reason" }`. Managers get the same shape **without `payer`**; the field is removed on the server.

**POST W/bookings**

```json
{ "vendorId": "…", "eventId": "…", "categoryId": "…", "title": "Sangeet dinner, 300 guests",
  "totalPaise": 30000000, "nextDueDate": "2027-02-10",
  "firstPayment": { "amountPaise": 5000000, "paidOn": "2027-01-10", "mode": "UPI", "receiptPublicId": null } }
```

`eventId: null` (General) is admin-only. `firstPayment` is optional, so recording a booking and its advance is one step.

**POST W/bookings/{bid}/payments** `{ "amountPaise", "paidOn", "mode", "receiptPublicId", "note" }`. Admins may also send `payer`. A payment larger than the remaining balance is allowed (tips, extras) but returned with `"warning": "OVERPAID"`.

**Void, flag and dismiss-flag** bodies are `{ "reason": "Duplicate entry" }`, required, at most 300 characters. Voiding a booking also hides its payments from all totals.

**Clearing a flag.** A flag clears when an admin edits the entry, voids it, or dismisses the flag because the entry was right. Each of these writes an `UNFLAG` audit row next to any `UPDATE` or `VOID` rows. Setting only `payer` doesn't clear a flag, since it corrects nothing the manager entered.

**Archived vendors** keep their name. Creating or renaming a vendor to an archived vendor's name returns `409 ALREADY_EXISTS` with `details.archivedVendorId`, so the UI can offer to restore it.

**Filters on GET W/bookings:** `?eventId=` (`general` for General), `?vendorId=`, `?categoryId=`, `?flagged=true`, `?dueBefore=2027-02-01`, `?sort=nextDueDate`.

**GET W/finance/summary**

```json
{ "data": {
    "totals": { "bookedPaise": 250000000, "paidPaise": 120000000, "balancePaise": 130000000 },
    "byCategory": [{ "id": "…", "name": "Food and beverages", "bookedPaise": …, "paidPaise": … }],
    "byEvent":    [{ "id": null, "name": "General", "bookedPaise": …, "paidPaise": … }],
    "byVendor":   [{ "id": "…", "name": "Sharma Caterers", "bookedPaise": …, "paidPaise": … }],
    "byPayer":    [{ "payer": "BRIDE_FAMILY", "paidPaise": … }, { "payer": null, "paidPaise": … }],
    "dueSoon":    [{ "bookingId": "…", "title": "…", "vendor": "…", "event": { "id": "…", "name": "…" }, "balancePaise": …, "nextDueDate": "…" }]
} }
```

`id` is the category, event or vendor id; `id: null` in `byEvent` is General. `payer: null` groups payments whose payer an admin hasn't set yet. `dueSoon` follows the same rule as the dashboard.

**Audit entry**

```json
{ "id": 812, "target": "PAYMENT", "targetId": "…", "action": "UPDATE", "field": "amountPaise",
  "oldValue": 500000, "newValue": 5000000, "changedBy": { "id": "…", "name": "Priya" }, "changedAt": "…" }
```

`action` is `CREATE`, `UPDATE`, `FLAG`, `UNFLAG` or `VOID`. For `UNFLAG`, `oldValue` keeps the flag (`{ "at", "by", "reason" }`) and `newValue` is the dismissal `{ "reason" }`, or `null` when an edit or void cleared it.

## Photos and uploads

Files never pass through the API. The API signs an upload, the browser sends the file straight to Cloudinary, then the API records the result.

| Method | Path | Access | Returns |
| --- | --- | --- | --- |
| POST | W/uploads/sign | A, M, P | 200 signed upload parameters |
| GET | E/photos | A, M (approved only), P (own uploads) | 200 list; `?status=PENDING\|APPROVED` |
| POST | E/photos | A, P | 201 photo records |
| POST | E/photos/approve | A | 200 `{ approved }` |
| DELETE | E/photos/{photoId} | A | 204, deletes the file and the row |

**POST W/uploads/sign**

```json
// request
{ "kind": "PHOTO", "eventId": "…" }      // or { "kind": "RECEIPT" }
// response
{ "data": { "uploadUrl": "https://api.cloudinary.com/v1_1/<cloud>/image/upload",
            "params": { "api_key": "…", "timestamp": 1797000000, "folder": "weddings/<wid>/events/<eid>",
                        "signature": "…" },
            "remainingInAlbum": 212 } }
```

- `PHOTO` is for admins and photographers; managers may sign `RECEIPT` only. Signatures are valid for 10 minutes.
- An album holds at most 300 photos. The server refuses to sign when it is full (`422 PHOTO_LIMIT_REACHED`).
- Photos are images only, at most 10 MB. The browser resizes larger files before uploading; that uploaded file is what guests download.
- Receipts go to `weddings/<wid>/receipts`; images and PDFs only, at most 10 MB.

**POST E/photos** after the uploads finish (up to 100 per call):

```json
{ "photos": [{ "publicId": "weddings/…/abc123", "width": 4000, "height": 6000, "bytes": 2400000 }] }
```

The server checks each `publicId` is inside this event's folder before saving it as PENDING; otherwise it returns `422 RULE_VIOLATION` (`PHOTO_OUTSIDE_EVENT`).

**GET E/photos.** Admins see every photo. Photographers see only their own uploads, in any status. Managers see only APPROVED photos; asking for `?status=PENDING` returns `403 FORBIDDEN`.

**POST E/photos/approve** `{ "photoIds": […] }` or `{ "all": true }` for every pending photo in the album.

**Photo object**

```json
{ "id": "…", "status": "APPROVED", "width": 4000, "height": 6000,
  "thumbUrl": "https://res.cloudinary.com/<cloud>/image/upload/w_400,q_auto,f_auto/…",
  "displayUrl": "https://res.cloudinary.com/<cloud>/image/upload/w_1600,q_auto,f_auto/…",
  "downloadUrl": "https://res.cloudinary.com/<cloud>/image/upload/fl_attachment/…",
  "uploadedBy": { "id": "…", "name": "Studio Lens" }, "createdAt": "…" }
```

## Public guest API and cron

Guest routes need no login; the token in the URL is the only key. They are rate-limited at 60 requests per minute per IP, and an unknown or archived token returns 404.

| Method | Path | Access | Returns |
| --- | --- | --- | --- |
| GET | /public/invite/{token} | G | 200 invitation page data |
| POST | /public/invite/{token}/rsvp | G | 200 updated answers |
| GET | /public/invite/{token}/events/{eventId}/photos | G | 200 approved photos |
| GET | /public/invite/{token}/events/{eventId}/photos.zip | G | 302 to a Cloudinary zip URL |
| GET | /cron/reminders | Cron secret | 200 `{ emailsSent }` |
| GET | /health | Public | 200 `{ status, time }` |
| GET | /health/db | Public | 200 `{ database }` |

**GET /public/invite/{token}**

```json
{ "data": {
    "household": { "name": "Sharma family" },
    "wedding": { "brideName": "Priya", "groomName": "Arjun", "city": "Pune", "welcomeMessage": "…",
                 "dateRange": { "from": "2027-02-12", "to": "2027-02-15" } },
    "events": [
      { "id": "…", "name": "Sangeet", "startsAt": "…", "venueName": "Leela Gardens",
        "venueAddress": "MG Road, Pune", "mapUrl": "…", "dressCode": "Indo-western",
        "streamUrl": "https://www.youtube.com/embed/…",
        "rsvp": { "status": "PENDING", "canRespond": true, "closesAt": "…" },
        "photoCount": 0 }
    ] } }
```

This response never includes `side`, headcount, other guests, or anything financial. `canRespond` is false once answered or within 36 hours of the event. An event with no date yet has `startsAt: null`, `closesAt: null` and `canRespond: false`; the page shows "Date to be announced", and an answer sent anyway gets the outcome `RSVP_CLOSED`.

**POST /public/invite/{token}/rsvp**

```json
{ "answers": [{ "eventId": "…", "status": "ACCEPTED" }, { "eventId": "…", "status": "DECLINED" }] }
```

Each answer is handled on its own: the response lists every event's result, so one closed event doesn't block the others.

```json
{ "data": { "results": [
    { "eventId": "…", "status": "ACCEPTED", "outcome": "SAVED" },
    { "eventId": "…", "status": "DECLINED", "outcome": "RSVP_CLOSED" } ] } }
```

Outcomes: `SAVED`, `UNCHANGED` (same answer repeated), `RSVP_CLOSED`, `RSVP_ALREADY_SUBMITTED`, `NOT_INVITED`.

**Photos and zip** follow the same token rules and return only APPROVED photos of an event the household is invited to.

**GET /cron/reminders** is called by Vercel Cron once a day with `Authorization: Bearer <CRON_SECRET>`. Any other caller gets 401. It emails admins about balances due within 3 days and deletes rate-limit rows older than two days.

**GET /health** needs no login and returns `{ "data": { "status": "ok", "time": "2027-02-14T13:30:00.000Z" } }`. It only shows that the API is running; it doesn't check the database.

**GET /health/db** runs `SELECT 1` and returns `{ "data": { "database": "ok" } }`, or `500 INTERNAL` when the database can't be reached.

## OpenAPI spec and tooling

`openapi.yaml` (OpenAPI 3.1) describes all 77 operations, and passes `redocly lint` with no errors. This doc explains the design; the spec is the exact contract.

**Where it lives:** `docs/openapi.yaml`, committed with the code. Any change to an endpoint changes the spec in the same pull request.

**What it gives you**

- **Interactive docs.** Serve the spec at `/api/docs` with Swagger UI or Redoc, so anyone can browse and try every endpoint. A static Redoc page (`api-docs.html`) is built from it; rebuild it whenever the spec changes with `npx @redocly/cli build-docs docs/openapi.yaml -o docs/api-docs.html`.
- **Typed frontend client.** `openapi-typescript` turns the spec into TypeScript types, and each `operationId` (`createBooking`, `submitRsvp`) becomes a function name.
- **Contract tests.** Integration tests can check that real responses match the spec.
- **CI check.** Add `npx @redocly/cli lint docs/openapi.yaml` to the GitHub Actions workflow so a broken spec fails the build.

**Keeping spec and code in step.** The Zod schemas in `shared/` are what the server actually enforces. For v1, the spec is written by hand and kept beside them. A later step is to generate the spec from the Zod schemas with `@asteasolutions/zod-to-openapi`, so the two can never disagree.

**Known lint warnings (accepted):** no `license` field in `info`, and the zip endpoint has a 302 but no 2xx response, which is correct for a redirect. The two health endpoints have no 4xx response, because they take no input.
