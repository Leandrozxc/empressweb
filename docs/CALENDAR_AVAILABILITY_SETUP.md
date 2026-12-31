# Automated Google Calendar Availability Setup

Empress and Co. uses a dedicated **Google Calendar** (via its Secret iCal URL) connected through the `get-calendar-availability` Supabase Edge Function to display live, anonymized date and time availability on `/book`.

> **Privacy Guarantee:** Client names, event titles, venues, emails, phone numbers, descriptions, and attendees are **stripped server-side** before anything reaches the browser. Visitors only see `Open`, `Limited (1 slot left)`, `Booked`, and anonymized unavailable time ranges.

---

## 1. Create a Dedicated Google Calendar

Do **not** connect your personal calendar. Create a dedicated calendar solely for confirmed bookings and rest days:

1. Open [Google Calendar](https://calendar.google.com) on desktop.
2. On the left sidebar next to **Other calendars**, click **`+`** → **Create new calendar**.
3. Name it **`Empress Bookings`**, set **Time zone** to **`(GMT+08:00) Philippine Standard Time` (`Asia/Manila`)**, and click **Create calendar**.
4. *(Optional)* Share the calendar with your team (3–5 crew members) under **Share with specific people or groups** so everyone sees confirmed events on their phones.

---

## 2. Copy the Secret iCal Address

1. Hover over **`Empress Bookings`** in the left sidebar → click **`⋮`** → **Settings and sharing**.
2. Scroll to **Integrate calendar**.
3. Copy the **`Secret address in iCal format`** (it ends with `/basic.ics` and starts with `https://calendar.google.com/calendar/ical/...`).
4. Treat this URL like a password — **never** put it in `.env.local` or any `VITE_` variable, and never commit it to Git.

---

## 3. Set the Supabase Edge Function Secret

Set the secret once in Supabase (either via Dashboard or CLI):

### Option A — Supabase Dashboard
1. Open project **`empress-web`** (`vbsrbddfurjxjbgaanrv`).
2. Go to **Edge Functions → Secrets**.
3. Add:
   - **Name:** `GOOGLE_CALENDAR_ICAL_URL`
   - **Value:** `<paste your Secret iCal URL>`
4. Save.

### Option B — Supabase CLI
```bash
supabase secrets set GOOGLE_CALENDAR_ICAL_URL="https://calendar.google.com/calendar/ical/.../basic.ics" --project-ref vbsrbddfurjxjbgaanrv
```

Once saved, `/book` automatically switches from manual-confirmation mode to live calendar sync (no website rebuild required).

---

## 4. Day-to-Day Workflow & Scheduling Rules

| Rule | Behavior |
| :--- | :--- |
| **Time zone** | `Asia/Manila` (Philippine Time, UTC+8) |
| **Capacity** | Up to **2 non-overlapping events per day** |
| **Standard session** | **5 hours** (`300` min) |
| **Automatic buffer** | **1.5 hours before + 1.5 hours after** each timed calendar event |
| **Cache refresh** | Server caches Google's `.ics` feed for **3 minutes** (up to 30 min stale fallback if Google temporarily fails); browser caches visible month for **2 minutes** |

### How to block dates
- **Confirmed timed event (e.g., 2:00 PM – 7:00 PM):** Add a normal event on **`Empress Bookings`**. The website automatically marks the day **`Limited (1 slot left)`** and blocks **`12:30 PM – 8:30 PM`** (including the 1.5 hr setup & travel buffer on both ends).
- **2nd confirmed event on the same day:** Adding a second timed event automatically marks the entire day **`Booked`**.
- **Full-day block (rest day, maintenance, out-of-town):** Create an **All-day event** on that date. The entire day displays as **`Booked`**.
- **Hold / tentative inquiry not confirmed yet:** Leave it **off** `Empress Bookings` (or mark it as **Free / Transparent** inside Google Calendar, which the parser ignores automatically).
- **Cancelled event:** Delete it or mark status as **Cancelled** — it disappears from `/book` within ~3–5 minutes.

### 1-Tap Email Workflow
When `RESEND_API_KEY` and `ADMIN_NOTIFICATION_EMAIL` are configured, every inquiry notification email includes an **"Add Confirmed Event to Google Calendar"** button pre-filled with the client's date, 5-hour time window (if chosen), venue, contact details, guest count, format, and `EMP-*` reference code. Only save it to **`Empress Bookings`** once confirmed with the client.

---

## 5. Rotating a Leaked Secret URL
If the Secret iCal URL is ever accidentally shared:
1. In Google Calendar → **Settings and sharing** → **Integrate calendar**, click **Reset** next to the Secret address.
2. Update `GOOGLE_CALENDAR_ICAL_URL` in Supabase Edge Function Secrets with the new URL.
