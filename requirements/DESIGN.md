# High-Level Design (HLD)

## System Architecture
```mermaid
flowchart TD
  subgraph Client
    A["Public Site (Web/Mobile)"]
    B[Sponsor Portal]
    C["Staff/Scanner App"]
    D[Executive Dashboard]
  end

  subgraph Edge
    CDN["CDN + WAF"] --> G[API Gateway]
  end

  A --> CDN
  B --> CDN
  C --> CDN
  D --> CDN

  subgraph CoreAPIs["Core APIs"]
    REG[Registration API]
    PAY[Payment API]
    SPO[Sponsorship API]
    ATT[Attendee API]
    CHK[Check-in API]
    CRM[CRM Sync Worker]
    ANA[Analytics API]
  end

  G --> REG --> DB[(OLTP DB)]
  G --> PAY --> DB
  G --> SPO --> DB
  G --> ATT --> DB
  G --> CHK --> DB
  G --> ANA

  subgraph Events
    BUS[(Event Bus)]
  end

  REG --> BUS
  PAY --> BUS
  SPO --> BUS
  ATT --> BUS
  CHK --> BUS
  BUS <--> CRM

  subgraph Analytics
    STREAM[Stream Processing]
    WARE[("Analytics Store (OLAP)")]
    MAP["Geo/IP Resolver"]
  end

  BUS --> STREAM --> WARE
  STREAM --> MAP
  ANA --> WARE

  subgraph Integrations
    GW["Payment Gateway(s)"]
    XRM[CRM]
    MSG["Email/SMS"]
  end

  PAY <--> GW
  REG --> MSG
  SPO --> MSG
  CRM <--> XRM
```

## Key Flowcharts

### Registration & Payment
```mermaid
flowchart TD
  S[Start] --> T[Select attendee class]
  T --> F[Collect profile fields]
  F --> V["Validate & verify email"]
  V --> W{Cap reached?}
  W -->|Yes| WL["Add to waitlist; send notice"]
  W -->|No| K{Paid class?}
  K -->|No| OK["Create registration; send email + QR"]
  K -->|Yes| P["Create payment intent + seat hold (15m TTL)"]
  P --> C{Capture payment}
  C -->|Success| OK
  C -->|"Fail/Timeout"| R["Release seat; show retry"]
  R -->|Retry| W
  R -->|Abandon| E[End]
  OK --> E
  WL --> E
```

### Sponsor Package & Pass Allocation
```mermaid
flowchart TD
  S[Choose package type] --> Inv[Issue invoice]
  Inv --> Paid{Payment received?}
  Paid -->|No| Rem[Send payment reminder] --> Paid
  Paid -->|Yes| Create["Create SponsorPackage with included_passes"]
  Create --> Dec{"remaining_passes > 0?"}
  Dec -->|Yes| Alloc["Allocate pass to attendee email; decrement remaining_passes"]
  Alloc --> Conf["Send allocation email + QR"]
  Conf --> Dec
  Dec -->|No| Done[All passes allocated]
```

### Check-in & Entitlements
```mermaid
flowchart TD
  Scan[Scan QR] --> Verify{"Verify signature & status"}
  Verify -->|Valid| Ent["Compute entitlements from role/package"]
  Verify -->|Invalid| Block["Deny + guidance"]
  Ent --> Log[Record check-in event]
  Log --> Admit["Admit; render badge icons (VIP/Press)"]
```

### Real-time Dashboard Pipeline
```mermaid
flowchart TD
  Ev["Registration/Payment/Sponsorship/Check-in events"] --> Bus[(Event Bus)]
  CRMW[CRM Sync Worker] -->|CRM account attributes| Bus
  Bus --> Stream["Streaming joins + geo enrichment + CRM attrs"]
  Stream --> OLAP[(Analytics Store)]
  OLAP --> API[Analytics API]
  API --> Dash["Executive Dashboard: tiles, geo map, top accounts"]
```
