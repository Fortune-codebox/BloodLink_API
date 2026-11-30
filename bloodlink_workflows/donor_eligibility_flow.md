```mermaid
flowchart LR
    E1[Donation completed] --> E2[Set next eligible date]
    E2 --> E3[Exclude from alerts until then]
    E3 --> E4[Reminder sent when eligible]
    E4 --> E5[Back in matching pool]
    E6[Donor deferred] --> E7[Reason logged]
    E7 --> E3
```