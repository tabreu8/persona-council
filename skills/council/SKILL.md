---
name: council
description: Entry point for persona work — routes a request to the right persona capability (create, think, ask, panel, walkthrough) and picks the rung that actually answers the question. Use when the user asks for the council, for personas generally, for feedback or perspectives on something, or invokes /council without saying which mode they want.
argument-hint: '[what you want weighed, in plain words]'
---

# council

> Reference files cited by bare name are in `references/` next to this SKILL.md.

One door. Hand the request to the skill whose description fits it -
`persona-create`, `persona-think`, `persona-ask`, `persona-panel`,
`persona-walkthrough` - and do not make the user learn their names. This skill
only adds the three things no single skill can decide on its own.

An empty request: say in three lines what the council can do, list the
personas and rosters available, and ask what they want weighed.

## 1. No personas yet → draft the seats, don't send them away

A fresh project has no personas. That is not a reason to run nothing or to
answer alone: draft seats for this decision per `dispatch.md` step 1, say they
are drafted, and run. Afterwards, offer once to save the seats that earned it.
If the user named a persona that does not exist, that is different - stop and
offer `persona-create`.

## 2. Pick the rung that answers it

- **One viewpoint** - "what would sales say", "quick gut check", a named
  persona - is `persona-think` (free, sees this chat) or `persona-ask`
  (1 agent, clean).
- **A decision on an artifact** - "review this before we decide", "should we
  ship this", a plan or proposal with no persona named - is a 3-seat `fanout`
  panel (4 agents). One seat sees through one lens and reads narrower than a
  plain review; three seats with different stakes plus a chairman who reads
  the artifact find what a plain review misses. Don't offer one seat as the
  cheaper alternative here - offer two seats if the user wants it smaller.
- **Can people get through it** - `persona-walkthrough`, one agent per walker.
- `chain` and `roundtable` only when the user asks for hardening or argument.

After a single ask, say what the panel would add, in one line.

Two routings that get confused:

- **Ideas vs judgement.** If the thing does not exist yet, it is `ideate`, not
  `review` - seats cannot endorse an idea they are being asked to invent. See
  `framings.md`.
- **Reacting vs using.** "How would X react to the signup page" is `react` in a
  panel. "Have X sign up" is `persona-walkthrough`: if the product can be driven
  and the question is whether people can *get through* it, walk it.

## 3. Offer the room once, never run it unasked

If the user is visibly weighing a consequential, hard-to-reverse decision and
has not asked, you may offer once:

> Want the room on this? `pricing-council` is 3 seats plus a chairman.

If they decline or ignore it, drop it for the rest of that decision.
