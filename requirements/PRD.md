# Product Requirements Document (PRD)
**Project:** Enhanced Annual Customer Event Site Registration & Enrollment Tracking App

## 1. Personas & needs
- **CEO/ELT:** Live registrations, geo heatmap, partner/customer presence, sponsorship revenue.  
- **Event Ops:** Capacity control, waitlists, badge & entitlement rules, check‑in, exports.  
- **Finance:** Real‑time payment notifications, reconciliation, sponsorship invoicing.  
- **Attendees:** Fast, mobile‑first registration, clear entitlements, confirmation QR, self‑service edits.  
- **Media/Analyst/VIP:** Role‑specific access (press/VIP lounges, program links).  
- **Sponsor Admin:** Buy package, assign/transfer passes.

## 2. User stories (selected) with acceptance criteria
- As a **customer**, I register free until capacity; otherwise I join a waitlist.  
  - **AC:** Required fields validated; confirmation email with QR & calendar invite.  
- As a **partner**, I pay $1,000 and receive a receipt and QR code.  
  - **AC:** Payment authorization + capture; webhook confirmation; receipt emailed.  
- As a **sponsor admin**, I purchase Bronze/Silver/Gold and allocate bundled passes.  
  - **AC:** Remaining passes tracked; allocations trigger attendee confirmations.  
- As the **CEO**, I view live counts by class, region, industry, and account tier, ≤60s lag.  
  - **AC:** Tiles, charts, geo map; drill to account details; CSV export.  
- As **Event Ops**, I scan QR codes for check‑in and enforce VIP/media lounge access.  
  - **AC:** Scan latency ≤500ms; entitlement badges visible; offline queue supported.

## 3. UX principles
- Mobile‑first responsive design; WCAG 2.1 AA accessibility; short, guided forms with progress indicators.  
- Prefill via magic links for invites (VIP, investors, sponsor passes).  
- Clear capacity/waitlist states; self‑service edits/cancellations.

## 4. Notifications
- Email/SMS for registration confirmation, payment receipt, sponsor allocations, reminders (T‑30/T‑7/T‑1), onsite guidance.

## 5. Reporting & analytics (user‑facing)
- Dashboard widgets: totals, mix by class, geo heatmap, industry, account tier, top on‑site accounts, sponsorship revenue.  
- Export: CSV for finance and ops.

## 6. Out‑of‑scope (Phase 1)
- Session scheduler, expo floor map, lead scanning, in‑app chat (candidate Phase 2).
