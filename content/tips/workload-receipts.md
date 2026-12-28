---
category: Continuity
tags:
  - CLI
readTime: 3 min
versionTag: v6.9.0
title: Make handoffs visible with workload receipts
summary: Tell a coordinator whether you’re still working, waiting for review or
  ready to clear.
guide: help-continuity
snippet: tc workload set waiting-external --wait review --clearance do-not-clear
  --summary "Waiting for review"
---

1. Run tc workload show to see the current receipt and what the coordinator sees.
2. Use tc workload set to report working, waiting-external or complete. Choose clearance separately. A review wait can still require an active session.
3. Before wrapping, record the latest verified change and next action. Start the replacement with tc start next so it receives the handoff.
