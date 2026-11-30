```mermaid
stateDiagram-v2
    [*] --> COLLECTED: Bag drawn at facility
    COLLECTED --> QUARANTINED: QR code assigned (tamper-evident)
    QUARANTINED --> SCREENING: Lab scans QR
    SCREENING --> RELEASED: All tests PASS
    SCREENING --> REJECTED: Any test FAIL
    QUARANTINED --> FLAGGED: QR mismatch / duplicate scan / tamper
    FLAGGED --> INVESTIGATION: Admin review
    INVESTIGATION --> REJECTED: Confirmed fraud
    INVESTIGATION --> QUARANTINED: Cleared
    RELEASED --> [*]: Available for transfusion
    REJECTED --> [*]: Destroyed + logged
````