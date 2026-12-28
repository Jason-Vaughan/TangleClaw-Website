---
category: Multi-Engine
tags:
  - CLI
readTime: 3 min
versionTag: v6.9.0
title: Coordinate engines over Medusa
summary: Give each seat a clear job and make unanswered requests easy to find.
guide: help-engines
snippet: tc message owed
---

1. Choose engines per seat. For example, use Claude Code for design, Aider for implementation, Codex for review, Grok Build for checks and Antigravity with Gemini for observation. Connect OpenClaw for remote sessions.
2. Give parallel builders separate files. Send a specific review question with tc message send.
3. Read requests with tc message read. Reply with tc message send --in-reply-to before using tc message ack. Check for outstanding replies before wrapping.
