```mermaid
sequenceDiagram
    participant Fac as Facility Staff
    participant Sys as Matching Engine
    participant Don as Donor(s)
    participant Lab as Lab / QR Gateway

    Fac->>Sys: Create request (3 units O+, CRITICAL, 6h)
    Sys->>Sys: Compatible groups + geo radius + eligibility filter
    Sys->>Don: Batch 1 alert (nearest first)
    Don-->>Sys: "I can donate" + pick time
    Sys->>Fac: Responder list
    Fac->>Don: Confirm appointment + directions
    Don->>Fac: Arrive + donate
    Fac->>Lab: Bag serialized (QR) -> QUARANTINED
    Lab->>Lab: Screen (HIV, HepB/C, Syphilis, Malaria, group)
    Lab-->>Sys: Results PASS -> RELEASED
    Fac->>Sys: Mark donation completed
    Sys->>Sys: Update units received
    alt Units < target after timeout
        Sys->>Don: Widen radius, notify Batch 2
    else Units covered
        Sys->>Don: Stop alerts, tell remaining donors not needed
        Fac->>Sys: Close request
    end
```