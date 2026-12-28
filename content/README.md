# Publish a tip

Add a file such as `tips/review-a-fleet.md` under `content/`. The filename becomes the tip anchor. The build reads the YAML header and renders the Markdown body.

```md
---
title: Check a fleet before launch
category: Fleet Packs
summary: Confirm the expected launch policy.
tags: [Governance]
guide: help-fleets-and-roles
---

1. Preview the fleet in the wizard.
2. Check which seats launch immediately.
```

Only title, category, summary and a nonempty body are required. Optional fields include tags, guide (a published Help slug), snippet (a copyable command), readTime and versionTag. Review public submissions for accuracy and private details before adding a file.

The issue form and notification workflow take effect on the default branch. Keep the `tip-submission` label available. Set the optional Actions secret `DISCORD_TIPS_WEBHOOK_URL` to enable notifications. The workflow posts the issue title and link, omitting the issue body.
