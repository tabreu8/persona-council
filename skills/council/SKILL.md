---
name: council
description: Entry point for persona work — routes a request to the right persona capability (create, think, ask, panel, walkthrough) and picks the cheapest rung that answers the question. Use when the user asks for the council, for personas generally, for feedback or perspectives on something, or invokes /council without saying which mode they want.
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

## 2. Default to the cheapest rung

| Rung | Spend |
|---|---|
| `think` | free, sees this conversation |
| `ask` | 1 agent |
| `walkthrough` | 1 per walker, plus your audit |
| panel `fanout` / `chain` | N + 1 |
| panel `roundtable` | N x rounds + 1 |

Which rung answers it:

- **One viewpoint** - "what would sales say", "quick gut check", a named
  persona - is `think` or `ask`.
- **A decision on an artifact** - "review this before we decide", "should we
  ship this", a proposal or plan with no persona named - is a 3-seat `fanout`
  panel. One seat is narrower than a plain review: in testing, a lone seat
  caught no more planted problems than asking with no skill at all, while
  three seats with different stakes plus a chairman caught more and surfaced
  problems the plain review never mentioned.

Say what the next rung up would add, and let the user climb:

> Asked the customer advocate — one clean read. If you want it weighed against
> sales and finance too, that's a 4-agent panel.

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
