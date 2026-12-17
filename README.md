# LIFE QUEST

**Your effort becomes your adventure.**

LIFE QUEST is a private, single-user study/time-management companion combined with an auto-exploration RPG. Study and activity time advances exploration; daily mission milestones grant hunting rights; weekend events convert weekly effort into event rewards.

## Current snapshot

- Prototype: `releases/life-quest-v0.2.zip`
- The ZIP contains the runnable `index.html` and the accompanying `docs/` design notes.
- Extract the ZIP and open `life-quest/index.html` in a modern browser.
- This is an early prototype, not a production release.

## Confirmed design rules

- TOEIC: under 60 min = -1 point; 60 min or more = +1 point and a hunting ticket; 120 min or more = another +1 point.
- Exam study: 60 min = +1 point; 120 min = +2 points. No deduction and no hunting ticket.
- Gaming: within 120 min = +1 point and a hunting ticket; within 60 min = another +1; within 30 min = another +1; over 120 min = -1 point.
- Entrepreneurship: milestone-based special events.
- Research: weekly target is configured on Sunday; meeting it grants a hunting ticket.
- Part-time work: attending a scheduled shift grants a hunting ticket.
- Phone discipline: avoiding phone use in the bedroom until midnight grants a hunting ticket.
- Exploration time: TOEIC + exam study + entrepreneurship + part-time work - gaming - sleep time after 00:00. Research is deliberately excluded from this formula.

## Game direction

- One highly customizable adventurer.
- Fully automatic exploration and hunting.
- Exploration rewards and hunting rewards are separate.
- Five monster rarities: Common, Uncommon, Rare, Epic, Legendary.
- Legendary encounters should be genuinely rare, with an initial design target of roughly one per month on typical play volume, not a guarantee.
- Common materials are for repeated equipment enhancement; Uncommon materials for level breakthroughs; Rare materials for crafting; Epic materials for steady endgame progression; Legendary materials for major power spikes.
- Weekday hunting remains worthwhile; Saturday and Sunday each host one weekly event.
- Sunday review and next-week planning issue the two event tickets for the following weekend.

## Development principles

- Keep the app comfortable for one person to use every day.
- Prefer one-tap and automatic flows over repetitive data entry.
- Do not make failure erase progress or make ordinary hunting feel unrewarding.
- Grow the bestiary, regions, gear, crafting, character customization, and skill builds over time.
- Data in the current prototype is stored in browser local storage. Export backups before clearing browser data.

## Repository structure

- `index.html`: planned main web app entry point (to be expanded from the prototype snapshot).
- `docs/`: design specifications.
- `releases/`: prototype snapshots.
