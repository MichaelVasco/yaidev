# Architecture decisions

- Keep governance records owner-scoped in public tables; authenticated users manage their own agent registry and read their execution history, while trusted edge functions write execution and event records to preserve audit integrity.