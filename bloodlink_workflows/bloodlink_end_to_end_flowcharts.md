```mermaid
flowchart TD
    subgraph DONOR[" DONOR"]
        D1[Register: blood group, location, phone, age, eligibility Qs] --> D2[OTP verify]
        D2 --> D3[Set availability + notification radius]
        D3 --> D4[Receive compatible request alert]
        D4 --> D5{Respond?}
        D5 -->|Yes| D6[Book appointment slot]
        D5 -->|No| D3
        D6 --> D7[Get directions to facility]
        D7 --> D8[Donate at facility]
        D8 --> D9[View donation history + next eligible date]
        D9 --> D10[Reminder when eligible again]
        D10 --> D4
    end

    subgraph FACILITY[" FACILITY (verified staff)"]
        F1[Register facility: licence + official contact] --> F2[Admin verifies facility]
        F2 --> F3[Add staff accounts]
        F3 --> F4[Create blood request: group, units, urgency, deadline]
        F4 --> F5[Confirm responders + appointments]
        F5 --> F6[Record donation completed / donor deferred]
        F6 --> F7[Close request when fulfilled]
        F7 --> F8[Create blood drive event]
    end

    subgraph FAMILY[" FAMILY REQUESTER"]
        FA1[Raise request linked to facility] --> FA2[Pending until facility confirms]
        FA2 --> FA3[Share verified request link]
    end

    subgraph SYSTEM[" SYSTEM / MATCHING ENGINE"]
        S1[Read requested blood group] --> S2[Look up compatible donor groups]
        S2 --> S3[Filter: in radius + eligible today + not deferred]
        S3 --> S4[Notify nearest batch first]
        S4 --> S5{Responses >= units needed?}
        S5 -->|No| S6[Widen radius, notify next batch]
        S6 --> S5
        S5 -->|Yes| S7[Stop alerts when units covered]
    end

    subgraph LAB[" QR / LAB SCREENING GATEWAY (anti-fraud layer)"]
        L1[At collection: bag serialized with tamper-evident QR] --> L2[Bag state = QUARANTINED in system]
        L2 --> L3[Certified lab scans QR]
        L3 --> L4[Lab uploads results: HIV, Hep B/C, Syphilis, Malaria, group]
        L4 --> L5{All pass?}
        L5 -->|Yes| L6[Bag state = RELEASED / AVAILABLE]
        L5 -->|No| L7[Bag state = REJECTED / destroyed]
        L6 --> L8[Chain-of-custody log updated]
        L7 --> L8
    end

    subgraph ADMIN[" ADMIN"]
        A1[Verify facilities] --> A2[Monitor requests + fraud: e.g. money requests]
        A2 --> A3[Manage content + eligibility rules]
        A3 --> A4[View analytics]
    end

    F4 --> S1
    S4 --> D4
    D6 --> F5
    D8 --> L1
    F6 --> L2
    FA2 --> F4
    F2 --> A1
```