# AI Log

## Tools I used

- **Claude Code (Opus 5.6):** planning, building, testing and deploying. I briefly switched to Sonnet 5.6, which wrote one message (the Neon setup summary).
- **Claude Desktop:** finding sources for my two ranking specs, like the 70% rule and typical rental costs.

Claude Code also drafted these write-ups from my chat history, code and answers.

## Three prompts that mattered

1. **"Your job is to plan out the stack for the website itself first, before we do any of the ranking logic."** I wanted something small and live before touching the hard part. I also told it to keep asking me questions and then write a spec. That became [specs/skeleton.md](specs/skeleton.md), and I had it build from that.
2. **"Start by making the logic, and confirming it works. Don't touch the website until we're sure the logic works."** I gave it my flip spec, which had worked examples and a table of numbers the code had to match. A wrong number on a nice-looking card is still wrong, so I wanted the math settled first.
3. **"Next, I want to build the shortlist for the listings and a way to narrow the listings... Ask clarifying questions."** Its questions got me to settle where saves live, what the filters are, and whether to cap the list at 3. The answers became [specs/shortlist-spec.md](specs/shortlist-spec.md), then the feature.

## Where the AI was wrong

- **It put too much on the cards.** The first real flip cards had a "Looks great on paper, but hasn't sold" warning and a "Why" section. That was in my spec, so it's partly on me, but once I saw it on screen it was too much for someone with 10 minutes. I had it cut both from the main page, put profit next to the main number, and save the details for the listing page.
- **It tried to build too much at once.** It planned the main screen and an editable listing page as one step. I'd picked that option, then changed my mind when I saw the plan. I rejected it and we did the main screen first.
- **It wrote a wrong label.** The rental page said its assumptions apply to every rental, but tax, insurance and vacancy only apply to that listing's state. Claude caught this one itself when it looked over the finished page, and fixed the wording.
- **It wrote a bad test.** One test checked that rent cards weren't links by looking for `<a`, which also matches `<article`. The test failed even though the page was fine, so the test got fixed, not the page.

## How I verified the work

**What I did:** I clicked through the site, checked math by hand, read the core code, and opened the sources behind the specs.

**What Claude did:**

- Wrote 165 automated tests, which all pass. They check the code against the number tables in my specs, plus the awkward cases: missing data, ties, pending listings, and values right on a cutoff.
- Recalculated the spec numbers separately from the app's code before building each ranking.
- Ran the site in a real browser at phone and desktop sizes. For the shortlist, it restarted the server, opened a second browser, and tried saving offline.

## What I did without AI

I made the calls on how to rank deals and wrote the two ranking specs, with Claude Desktop helping me find sources. I also picked the stack, decided what order to build in, and decided what goes on a card and what waits for the listing page.

On a team, I wouldn't trust AI to decide what a "good deal" means, or to decide how much to build. It's fast and it checks its own work well, but it checks against whatever you told it. If the spec is wrong, you get a wrong answer with passing tests.

## Full history

- **Claude Code:** [docs/ai-history/claude-code.md](docs/ai-history/claude-code.md) has my prompts, its replies, its questions and its plans. The notes at the top say what was shortened, redacted or left out.
- **Claude Desktop:** **TODO: add the share link or export.**
