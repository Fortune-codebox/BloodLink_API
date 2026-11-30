```mermaid
flowchart LR
    subgraph LEGEND["📘 ERD LEGEND"]
        direction TB
        K1["PK = Primary Key"]
        K2["FK = Foreign Key"]
        K3["UK = Unique Key"]
        K4["||--o|  = One to Zero-or-One"]
        K5["||--o{  = One to Many"]
        K6["}o--||  = Many to One"]
        K7["||--||  = One to One"]
        K1 --- K2 --- K3 --- K4 --- K5 --- K6 --- K7
    end
    style LEGEND fill:#fffbe6,stroke:#d4a017,stroke-width:2px,color:#000
```

```mermaid
erDiagram
    USERS ||--o| DONOR_PROFILES : has
    USERS ||--o| FACILITY_STAFF : has
    USERS ||--o| FAMILY_REQUESTERS : has
    USERS ||--o| ADMINS : has

    BLOOD_GROUPS ||--o{ DONOR_PROFILES : "donor group"
    BLOOD_GROUPS ||--o{ BLOOD_REQUESTS : "requested group"
    COMPATIBILITY_RULES }o--|| BLOOD_GROUPS : "donor->recipient"

    FACILITIES ||--o{ FACILITY_STAFF : employs
    FACILITIES ||--o{ BLOOD_REQUESTS : receives
    FACILITIES ||--o{ BLOOD_DRIVES : hosts
    FACILITIES ||--o{ LABS : "certified labs"

    BLOOD_REQUESTS ||--o{ REQUEST_MATCHES : generates
    BLOOD_REQUESTS ||--o{ RESPONSES : receives
    BLOOD_REQUESTS ||--o{ APPOINTMENTS : schedules
    BLOOD_REQUESTS ||--o| REPORTS : "flagged by"

    DONOR_PROFILES ||--o{ RESPONSES : submits
    DONOR_PROFILES ||--o{ APPOINTMENTS : books
    DONOR_PROFILES ||--o{ DONATIONS : makes
    DONOR_PROFILES ||--o{ NOTIFICATIONS : receives
    DONOR_PROFILES ||--o{ DRIVE_REGISTRATIONS : registers

    APPOINTMENTS ||--o| DONATIONS : results_in
    DONATIONS ||--|| BLOOD_BAGS : "creates (QR)"
    BLOOD_BAGS ||--o{ LAB_SCANS : "scanned by"
    BLOOD_BAGS ||--o{ CHAIN_OF_CUSTODY : "tracks"
    LABS ||--o{ LAB_SCANS : performs
    LAB_SCANS ||--|| LAB_RESULTS : produces

    BLOOD_DRIVES ||--o{ DRIVE_SLOTS : has
    DRIVE_SLOTS ||--o{ DRIVE_REGISTRATIONS : booked_by

    USERS {
      uuid id PK
      string phone
      string role
      bool otp_verified
    }
    DONOR_PROFILES {
      uuid id PK
      uuid user_id FK
      uuid blood_group_id FK
      point location
      int radius_km
      bool available
      date next_eligible_date
      enum status
    }
    BLOOD_BAGS {
      uuid id PK
      uuid donation_id FK
      string qr_code UK
      enum state "COLLECTED|QUARANTINED|SCREENING|RELEASED|REJECTED|FLAGGED"
      timestamp collected_at
      uuid facility_id FK
    }
    LAB_SCANS {
      uuid id PK
      uuid bag_id FK
      uuid lab_id FK
      string scanned_qr
      timestamp scanned_at
      bool qr_valid
    }
    LAB_RESULTS {
      uuid id PK
      uuid scan_id FK
      bool hiv
      bool hepb
      bool hepc
      bool syphilis
      bool malaria
      string blood_group
      enum overall "PASS|FAIL"
    }
    CHAIN_OF_CUSTODY {
      uuid id PK
      uuid bag_id FK
      string actor_role
      uuid actor_id
      enum event "ASSIGNED|SCANNED|MOVED|RELEASED|REJECTED"
      timestamp at
    }
```