# Daydreamer

**A little room for your day.**

Daydreamer is a browser-based personal planning, focus and reflection workspace. Bring your daily schedule, longer-term intentions, creative ideas and mindful routines together in one adaptable space.

## Explore Daydreamer

### Plan your time
- **Daily:** custom time intervals, available hours, exact-time appointments, untimed plans, To Do, Daily Commitments and Journal. Add, duplicate, complete, reschedule and drag notes; create finite recurring schedules and edit individual occurrences or future repeats.
- **Meet Your Day:** review and organize your day through a guided planning experience.
- **Your Space:** choose a rest-of-week preview, last-week summary, activity shortcuts, Focus Audio or motivational quotes.
- **Monthly:** calendar, current-week Schedule, To Do and Journal views, undated Weekly Notes, date navigation and period summaries.
- **Yearly:** annual direction, quarterly intentions, reflections, linked next steps, selective carry-forward and life-support planning.

### Capture and organize
- Rich-text notes with titles, highlights, bold, italic, underline, bullets, indentation, links and individual checkbox tasks.
- Tags, search, attachments, bulk selection, moving, tagging, deletion and sharing.
- Share individual notes, collections or available time; preview before sharing.

### Focus and recharge
- Focus Mode: commitment, mantra, interval notes, interruption log, optional reflection, breaks and saved session reports. Minimize the session while continuing to work.
- Focus Audio: independent music, ambience, binaural tones and metronome controls, tempo presets and playback while the page remains open.
- Guided visualization, breathing, planning, Untangle My Thoughts, The Two-Minute Start and Monthly Compass. Save supported activity reports to notes and favorite activities for quick access.
- Inspiration Library: source-linked stories, role models, search, filters and favorites.

### Make it yours
- Six personalities: Zen, Builder, Founder, Poet, Astronaut and Gamer, with distinct themes, language, quotes and original soundtracks.
- Shortcuts to Google Meet, Google Drive and custom websites.
- Browser reminders, sound, configurable planning preferences and JSON backup/restore.
- Guest planning without an account; invited testers can sync notes and selected preferences. Attachment binaries remain device-local.

## Run locally

```sh
git clone https://github.com/angel-saber/Dayline.git
cd Dayline
npm ci --ignore-scripts
npm run check
npm test
npm start
```

Node.js 24 runs the development checks; Python 3 serves the website at http://localhost:8080. The exactly pinned development tools generate and verify static assets, formatting, and tests. The deployed website has no npm runtime dependency. After source edits, run `npm run format` to regenerate styles, personality bootstrap/Settings, and cache versions. Commit the generated output with the sources.

## Code structure

- `dist/index.html`: page structure; `dist/js/app.js`: small application entry point.
- `dist/js/app/`: planner coordination and connections between features.
- `dist/js/features/`: accounts, activities, attachments, bulk actions, Daily, Focus, Monthly/Weekly Notes, Yearly, note editing, onboarding, reminders, settings/backups, and sharing.
- `dist/js/personalities/zen/`, `builder/`, `founder/`, `poet/`, `astronaut/`, `gamer/`: each personality's authored copy, descriptions, quotes, mantras, onboarding preview, theme, and original soundtrack.
- `dist/js/shared/`: date/time, scheduling, validated storage, DOM, and download helpers.
- `dist/styles/index.css`: ordered stylesheet sources; `dist/styles.css`: generated single-file browser bundle.
- `tests/<feature>/`: organized behavior and regression tests.
- `scripts/`: dependency/export checks and local stylesheet generation.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for module ownership and guidelines. Personalities belong in folders within the same application; use temporary branches for developing changes, rather than permanent branches for each personality.

## Current hosting and account status

Account operations now use separate auth, notes, and preferences interfaces, with
Supabase as the current adapter. See [PROVIDER_PORTABILITY.md](docs/PROVIDER_PORTABILITY.md)
for migration formats, stable identities, future purchase-policy models, and the
free-first budget rule. All personalities remain free; payments and admin purchase
controls are not enabled.

The complete website is in `dist/`. GitHub Pages is the current development host. In repository settings choose **Pages → Source → GitHub Actions**. The **Deploy GitHub Pages** workflow publishes changes to `dist/` on `main` and supports a manual deployment from `main`. Feature branches cannot deploy through this workflow. **Checks** validates code; it does not publish the site.

The dedicated Supabase Free project is configured for private account testing, with public signup disabled. Existing accounts can use email links or password sign-in when a password is provisioned. Notes and selected settings sync per account; attachment binaries and browser notification/audio permission remain device-local. The default email sender has recipient restrictions. See [docs/ACCOUNTS_SETUP.md](docs/ACCOUNTS_SETUP.md). Guest planning remains usable without an account.

End-to-end encryption is a separate development prototype, not an enabled feature of the live app. This organizational refactor does not migrate account data or change authentication rules.

Browser storage belongs to each site's origin. Before moving to a new domain or host, export notes from the old site and restore them on the new site. Do not assume local notes transfer automatically. Browser reminders and focus audio require the page to remain open; this website does not currently cache its shell for offline loading.

## Website launch direction

Finish and validate the website here first. When ready to launch, move `dist/` to a free static hosting plan whose terms permit the intended commercial use. GitHub remains a source-code repository if desired; runtime hosting is independent of it. No hosting move, payment integration, or ad provider is configured by this cleanup.

The planned business model is:

- Optional supporter payments.
- Paid extras with clearly defined entitlements.
- Unobtrusive banner placements that reserve space and preserve the planner layout.
- A paid ad-free option.

These are planned features, not currently active payments or ads. Hosting limits, commercial-use terms, account costs, payment fees, privacy requirements, and entitlement handling must be reviewed when choosing the launch services. See [docs/WEB_RELEASE_PLAN.md](docs/WEB_RELEASE_PLAN.md).

## Development and validation

Follow [docs/WORKFLOW.md](docs/WORKFLOW.md). Run `npm run format` after edits, then `npm run format:check`, `npm run check`, and `npm test`. Verify relevant browser interactions before release. Keep planner backups, credentials, account tokens, and payment secrets out of the repository.
