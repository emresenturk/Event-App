# High-Level Design (HLD)

## System Architecture
```mermaid
flowchart TD
  subgraph Client
    A["Public Site (Web/Mobile)"]
    B[Sponsor Portal]
    C[Staff/Scanner App]
    D[Executive Dashboard]
  end

  subgraph Edge
    CDN[CDN + WAF] --> G[API Gateway]
  end

  A --> CDN
  B --> CDN
  C --> CDN
  D --> CDN

  subgraph Core APIs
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

  subgraph Events
    BUS[(Event Bus)]
  end

  REG --> BUS
  PAY --> BUS
  SPO --> BUS
  CHK --> BUS
  CRM --> BUS

  subgraph Analytics
    STREAM[Stream Processing]
    WARE[Analytics Store (OLAP)]
    MAP[Geo/IP Resolver]
  end

  BUS --> STREAM --> WARE
  STREAM --> MAP
  D --> ANA --> WARE

  subgraph Integrations
    GW[Payment Gateway(s)]
    XRM[CRM]
    MSG[Email/SMS]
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
  T -->|Free classes| F[Collect profile fields]
  T -->|Paid classes| P["Create payment intent + seat hold (15m TTL)"]
  F --> V["Validate & verify email"]
  P --> C[Capture payment]
  C -->|Success| V
  C -->|"Fail/Timeout"| R["Release seat; show retry"]
  V --> W{Cap reached?}
  W -->|No| OK["Create registration; send email+QR"]
  W -->|Yes| WL["Add to waitlist; send notice"]
  OK --> E[End]
  WL --> E
```

### Sponsor Package & Pass Allocation
```mermaid
flowchart TD
  S[Choose package type] --> Pay[Invoice/Pay]
  Pay -->|Paid| Create[Create SponsorPackage with included_passes]
  Create --> Alloc[Allocate pass to attendee email]
  Alloc --> Dec{remaining_passes > 0?}
  Dec -->|Yes| Alloc
  Dec -->|No| Done[All passes allocated]
  Alloc --> Conf[Send allocation email+QR]
```

### Check-in & Entitlements
```mermaid
flowchart TD
  Scan[Scan QR] --> Verify[Verify signature & status]
  Verify -->|Valid| Ent[Compute entitlements from role/package]
  Verify -->|Invalid| Block[Deny + guidance]
  Ent --> Log[Record check-in event]
  Log --> Admit[Admit; render badge icons (VIP/Press)]
```

### Real-time Dashboard Pipeline
```mermaid
flowchart TD
  Ev[Registration/Payment/Check-in events] --> Bus[(Event Bus)]
  Bus --> Stream[Streaming joins + geo enrichment + CRM attrs]
  Stream --> OLAP[(Analytics Store)]
  OLAP --> Dash[CEO Dashboard tiles, geo map, top accounts]
```
