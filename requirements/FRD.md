# Functional Requirements Document (FRD)
**Project:** Enhanced Annual Customer Event Site Registration & Enrollment Tracking App

## 1. Architecture (logical)
- **Frontends:** Public registration site, Sponsor portal, Staff/Scanner app, Executive dashboard.  
- **APIs:** Registration, Payments, Sponsorships, Attendee, Check‑in, CRM Sync, Analytics.  
- **Data stores:** OLTP DB (registrations, orders, attendees), Event bus, Analytics store (OLAP/stream).  
- **Integrations:** Payment gateway(s), CRM, Email/SMS, GeoIP/Maps.

## 2. Functional flows
### 2.1 Registration & capacity
- Enforce per‑class caps; maintain waitlists.  
- Paid classes: seat hold at payment‑intent (15‑minute TTL); on success, commit; on timeout, release.  
- Free classes: direct registration if capacity exists, otherwise waitlist.

### 2.2 Payments
- Support card and invoice; idempotent capture; webhook updates; refunds; reconciliation exports.  
- Sponsor packages: purchase → pass ledger; allocate/transfer passes.

### 2.3 Entitlements & check‑in
- Derive lounge/program access from role/package; encode in QR claims.  
- Idempotent scans; online/offline modes; audit trail with timestamp, gate, result.

### 2.4 CRM sync
- Deterministic (email domain) + fuzzy (company name) matching to accounts; pull industry/tier/contract size.  
- Exceptions routed to manual review queue.

### 2.5 Analytics
- Stream processing joins registration, payments, CRM attributes, and GeoIP; aggregates update ≤60s for dashboard.

## 3. Security requirements
- **AuthN/AuthZ:** Email verification for public; SSO for staff/ELT; role‑based access (Admin, Ops, Finance, CEO/ELT, Sponsor Admin, Scanner).  
- **Data protection:** TLS 1.2+; AES‑256 at rest; vault for secrets; never store full PAN (PCI segmentation).  
- **AppSec:** WAF, rate limiting, CAPTCHA on abuse signals, CSRF defense, input validation & output encoding, immutable audit logs.  
- **Privacy:** Consent logging, purpose limitation, DSR workflow, time‑bound retention & deletion.

## 4. Non‑functional requirements
- **Performance:** P95 API < 300ms under 10× baseline; scanner < 500ms.  
- **Availability:** 99.9% pre‑event; 99.99% event days; blue/green deploys with health checks.  
- **Scalability:** Autoscaling + queue back‑pressure; CDN for static assets.  
- **Observability:** Structured logs, metrics, traces; SLOs with alerting; synthetic monitoring.

## 5. Data model (selected)
- **Attendee:** id, class, name, title, company, email, phone, LinkedIn, address, CRM_account_id, industry, account_tier, contract_size_range, status, entitlements.  
- **Order/Payment:** id, payer, amount, currency, method, status, gateway_ref, invoice_no, refund_ref.  
- **SponsorPackage:** id, type, price, included_passes, remaining_passes, company, billing_contact.  
- **CheckInEvent:** id, attendee_id, timestamp, scanner_id, venue_gate, result.

## 6. API surface (illustrative)
- `POST /registrations`  
- `POST /payments/:orderId/capture` + webhook `/payments/webhook`  
- `POST /sponsorships` and `/sponsorships/:id/allocate-pass`  
- `POST /checkin/scan`  
- `GET /dashboard/tiles`, `/dashboard/geo`  
- `POST /crm/sync`

## 7. Algorithms (pseudocode)
```text
function reserveSeat(class):
  if seatsRemaining(class) == 0: return WAITLIST
  token = createHold(class, ttl=15m)
  return token

function finalizeSeat(token, paymentStatus):
  if paymentStatus == SUCCESS and holdValid(token):
     commitSeat(token.class); closeHold(token); return CONFIRMED
  else:
     releaseHold(token); return FAILED
```
```text
function allocateSponsoredPass(packageId, attendeeEmail):
  pkg = getPackage(packageId)
  if pkg.remaining_passes == 0: return ERROR("No passes left")
  if partnerCapReached(): return ERROR("Partner cap reached")
  createAttendee(attendeeEmail, class="partner", source="sponsor", packageId)
  pkg.remaining_passes -= 1
  save(pkg); sendConfirmation(attendeeEmail)
```
```text
function matchAccount(attendee):
  domain = extractDomain(attendee.email)
  acct = crm.findByDomain(domain)
  if acct: return acct
  acct = crm.fuzzyFindByCompany(attendee.company)
  if acct.confidence >= 0.8: return acct
  enqueueForManualReview(attendee); return NULL
```

## 8. Open questions
1) Which CRM and fields define “size of contract” and “tier”?  
2) Preferred payment providers and invoicing (multi‑currency, tax/VAT)?  
3) Regions for dashboard rollups (country, state, metro)?  
4) Are investor/VIP registrations invite‑only via magic links?  
5) Data retention period (e.g., purge PII after event + 12 months)?
