# ADR-0004: Google Analytics 4 with Consent Mode v2

Status: Accepted

## Context
Owner wants visitor counts and the quiz funnel: who starts, how far they get, who completes, how long it takes. Site is static on GitHub Pages, no build. UK/EU visitors: PECR/GDPR require consent before analytics cookies.

## Decision
`analytics.js` adapter exposing `globalThis.Analytics` (`track`, `timer`). GA4 via gtag.js with Consent Mode v2: all storage `denied` by default, banner with equal Accept/Reject, choice in `localStorage` (`ccap_analytics_consent`), "Cookie settings" link to change it. gtag.js only loads when `GA_ID` is real and host is not local, so offline `index.html` still works.

Funnel events fired from UI actions, not QuizCore: `quiz_start`, `quiz_resume`, `question_view`, `summary_view`, `quiz_complete`, `quiz_abandon`, `quiz_restart`. `quiz_complete` fires from the finish action only, so resuming a finished session does not double-count. Duration is active time (tab visible), persisted in `ccap_quiz_timer`, outside the versioned Session.

## Consequences
- Denied users still send cookieless pings; GA models their behaviour. Totals are estimates.
- Event params need registering as custom definitions in GA to appear in reports.
- One more deployed file.

## Alternatives considered
- Cookieless analytics (GoatCounter, Plausible, Cloudflare): no banner needed, exact counts; rejected as owner wants GA.
- Basic Consent Mode (no gtag.js until Accept): strictest privacy, loses all data from non-consenting users.
- Timer in Session: needs a version bump in `restore()` for a UI concern.
