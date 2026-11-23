# Dispatch: the steps every sub-agent run shares

`persona-ask`, `persona-panel` and `persona-walkthrough` do different things,
but they send personas out and bring results back the same way. This is that
shared procedure. Each skill says what it does differently at each step;
everything else happens exactly as written here.

## 1. Resolve every persona first

Per `resolving-personas.md`. Two kinds of miss, handled differently:

- **The user named a persona that does not exist** ("ask vc-skeptic"): stop
  before spawning anything, list close matches, and offer `persona-create`.
  Never fake a persona the user believes they authored.
- **The user named nobody, and no saved persona fits** - including a fresh
  project with none at all: draft the seats this decision needs and run them.
  Do not send the user off to author personas first; that turns a request into
  homework, and the run is how they find out which seats are worth keeping.

A drafted seat is not a job title. Each one gets, at minimum:

```yaml
id: renewal-desk-lead
name: Renata Alves
role: Head of Customer Success, owns renewals for 1,200 mid-market accounts
stake: "Every surprised customer becomes your call, and your number is renewals."
mandate: "Say no to any change that reaches a customer before someone can tell
  them what it costs them."
lens: ["who pays more and when they find out", "what the renewal call sounds like"]
blind_spots: ["unit economics - fights as hard for an unprofitable account"]
```

A seat describes a person and what they stand to lose - never invented facts
about the case. "CTO of a customer on 6 seats making millions of calls" puts
numbers into the run that nobody measured, and they come back as the
headline evidence. Leave quantities to the artifact.

Pick seats that **lose something different** if this goes wrong:

- the person it **lands on** - the customer, the candidate, the user;
- the person who has to **run it** after the decision - support, on-call,
  operations, whoever answers the ticket or reverses it at 3am;
- the person who **owns the number** it is meant to move.

The middle seat is the one that gets skipped, and it is the one that asks
"how do we undo this?" and "who answers the phone?". Three such seats beat
five departments. Write them to
`<memory.scratchPath>/seats/<id>.md`, name them as drafted in the confirmation
line, and after the run offer once to save the ones that earned it (copy into
the persona source; `persona-create` can sharpen them later).

## 2. Build the brief

A sub-agent starts empty; the brief is the whole of what it knows. A thin one
comes back as four variations of `insufficient-information`, or a walker lost
for the wrong reasons.

The brief contains, and contains only:

- **The question or goal, verbatim** - the user's words, not your paraphrase.
- **The artifact** - inline, or as an absolute path the sub-agent can read.
- **Attachments** the user named. Pass paths; let the sub-agent read them.
- **The standard, verbatim**, if the framing is `gate`.
- **Bare facts** the persona needs and cannot look up - numbers, constraints,
  who already decided what - and anything deliberately out of scope.

Before dispatching, ask what a competent person in these seats would want to
know first. If a critical fact is missing and cheap to get - a number in the
repo, a one-line answer from the user - get it before spending N agents. If it
is expensive, dispatch anyway and say in the brief what the seats are working
without.

It must never contain your opinion, the user's apparent preference, praise or
criticism of the artifact, what you expect back, what another persona or a
previous run concluded, deadline pressure, or sunk cost. Deadline and sunk
cost feel most like facts and do the most damage: "we've already built most of
it" is an argument, not context. The test for any line:

> Would this sentence still be in the brief if the user were hoping for the
> opposite answer?

You are the only way bias reaches a sub-agent. Isolation is real; neutrality
is your discipline.

## 3. Say what you are about to spend

One line - two at most - naming the seats, framing, agent count and where the
result is kept. If it is more than one agent, wait for a yes. A single ask
just runs.

> Review of proposal.md by Dana (customer eng lead - it lands on her), Marcus
> (support - runs it), Priya (CFO - owns the number), all drafted. 3 agents +
> chairman, scratch. Go?

No paragraphs about method, no menu of alternatives beyond one "or cheaper:"
clause. The user should be able to say yes without scrolling.

Recommend the cheapest rung that answers the question (`panel-topologies.md`),
and say what the next one up would add.

## 4. Dispatch

Every sub-agent prompt has the same four parts, in this order:

```
<one line: who you are and what you are doing - "You are answering as a
specific persona. Adopt it completely." or the equivalent for the skill>

<full contents of the persona file, frontmatter and body>

---

<the brief: question or goal, artifact, attachments, facts>

---

Respond using exactly this contract:
<the contract for this kind of run - verdict-contract.md,
contribution-contracts.md, or journey-contract.md>
```

- Sub-agents that do not depend on each other go out **in a single message**, so
  they run concurrently and none can anchor on another.
- Use the agent the skill names (`persona-runner`, `persona-walker`,
  `persona-chairman`). If the harness does not have it, a general-purpose
  sub-agent with the same prompt and that agent's rules works.
- Never tell a sub-agent who else is in the room, and never show it a persona's
  past positions.

## 5. Keep the result

Per `memory.md`. **Scratch by default.** Use the decision store only when the
user is actually deciding - "we're choosing", "write this up", or a choice that
is expensive to reverse. When unsure, choose scratch and say it can be promoted.

Get the timestamp with `date -u +%Y-%m-%dT%H:%M:%SZ`; never invent one.

- **scratch** → `<memory.scratchPath>/run-<timestamp>-<slug>.json`
- **decision** → `<memory.decisionsPath>/<id>/decision.json`, id from the date
  and a short slug

Always record `kind`: it decides how the memo renders the run. Never hand-write
a memo; write the JSON and render it:

```bash
npx persona-council memo <id>                          # markdown
npx persona-council memo <id> --html --out memo.html   # rich page
npx persona-council prune                              # tidy scratch
```

## 6. Present

Lead with what the user came for; each skill says what that is. The findings
are the product - process is not. Seat bios, method, file paths and a menu of
next steps all cost reading time and, in blind comparisons, are what made a
panel read worse than a plain review that found less.

End with **one footer line**: what went into the brief (so the user can tell
"the persona disagreed with me" from "the persona had half the picture"), what
this run could not see, and the single most useful offer - save the drafted
seats, record it as a decision, or render the page. Pick one offer, not three.

If a result makes a persona look miscalibrated - it agreed with everything, or
objected to things its real counterpart would not - say so once, with the
evidence, and offer to adjust it through `persona-create`. Never edit a
persona on your own.

`output.artifact`: `ask` - the page can be the one offer when the run is of
record (`persona-council memo <id> --html`); `always` - render it without
asking; `never` - do not offer.

## When something goes wrong

- **A sub-agent errors or returns nothing**: name it, work with the rest, and
  say the run was incomplete. Never drop a seat silently.
- **Everything comes back `insufficient-information`**: that is the finding, and
  usually means the brief was thin. Report what they said was missing and offer
  to re-run once it exists.
- **The user aborts mid-run**: keep what completed, marked partial, in scratch.
