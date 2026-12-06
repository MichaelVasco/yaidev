# Architecture decisions

- Keep governance records owner-scoped in public tables; authenticated users manage their own agent registry and read their execution history, while trusted edge functions write execution and event records to preserve audit integrity.
- Implement the five reliability modules as one shared route-driven workspace over existing governance records, so access controls and data handling stay consistent.