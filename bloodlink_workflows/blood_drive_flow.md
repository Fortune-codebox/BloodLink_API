```mermaid
flowchart TD
    B1[Organiser/Facility creates event + slots] --> B2[Donor registers for slot]
    B2 --> B3[Attendance recorded]
    B3 --> B4[Completed donations recorded]
    B4 --> B5[QR assigned per bag -> lab gateway]
    B5 --> B6[Eligibility updated]
```