# Business Requirements Document (BRD)
**Project:** Enhanced Annual Customer Event Site Registration & Enrollment Tracking App  
**Event:** May 14–15, 2026 · Javits Center, New York City

## 1. Objectives
- Provide leadership a real-time dashboard of registrations, attendee mix (customer/partner/media/VIP/investor), geography/region, industry, and account size (via CRM).
- Deliver a frictionless registration and payment experience (web & mobile) with capacity controls per ticket class.
- Support partner sponsorship sales (bronze/silver/gold) with bundled passes and payment notifications.
- Enable onsite operations (QR codes, check-in, badges/entitlements, live counts).

## 2. Scope
**In:** Registration site/app, ticketing & capacity, sponsorship purchase, payments, confirmations, CRM integration, analytics dashboard, notifications, check-in & badges, media/analyst/VIP modules.  
**Out (Phase 1):** Session scheduler, expo floor map, lead scanning, in‑app chat (candidate Phase 2).

## 3. Attendee classes & caps (business rules)
- **Customers (free):** up to 3,000.  
- **Partners (paid, non‑sponsor):** up to 1,500 @ $1,000/person.  
- **Partner sponsors (paid packages):** up to 400 packages total:  
  - Bronze: 250 × $25K, **3** passes each.  
  - Silver: 140 × $50K, **5** passes each.  
  - Gold: 10 × $125K, **10** passes each.  
- **Media/Analysts (free):** up to 500 total (250 media, 200 industry, 50 financial) with press program & lounge access.  
- **VIP speakers (free):** up to 100 with VIP lounge & exclusive events access.  
- **Investors (free):** up to 100; part of VIP program; VIP lounge access.  
**Rule:** The 1,500 partner‑attendee capacity is inclusive of a‑la‑carte and sponsor‑bundled passes.

## 4. Success metrics
- Registration conversion ≥ **65%**; mobile abandon < **15%**.  
- Payment success ≥ **98%**; refund error rate < **0.5%**.  
- Dashboard freshness ≤ **60s** end‑to‑end; CEO login adoption ≥ **90%** of ELT.  
- Onsite check‑in time ≤ **10s/person**; duplicate check‑ins < **0.2%**.  
- CRM account match rate ≥ **95%** (domain + company name match, plus manual resolve queue).

## 5. Assumptions, dependencies & constraints
- CRM available (e.g., Salesforce or Dynamics) exposing account tier/industry/contract size.  
- PCI‑DSS compliant payment provider(s); PII privacy (GDPR/CCPA).  
- SSO (OIDC/SAML) for staff/ELT; Email/SMS provider for notifications.  
- CDN/WAF in front of public endpoints; autoscaling for spikes.

## 6. Risks & mitigations
- **Over‑capacity:** hard caps + waitlists per class.  
- **Payment outage:** dual gateways, retries, graceful fallback messaging.  
- **Data mismatch to CRM:** deterministic + fuzzy match; exception review queue.  
- **Traffic spikes:** autoscaling API, queue back‑pressure, static asset caching.

## 7. Timeline (high‑level)
- Requirements & HLD completed this module; subsequent modules cover build, test, and launch readiness leading up to May 2026.
