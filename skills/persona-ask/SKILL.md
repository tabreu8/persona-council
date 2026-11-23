---
name: persona-ask
description: Query one saved persona in an isolated sub-agent that sees only a clean, neutral payload, so its verdict is not anchored to the current conversation. Use when the user wants an unbiased or independent read, a second opinion, a sanity check, or a review of a document or diff by a specific persona. Supports attaching files to the persona's clean context.
argument-hint: '<persona-id> <question> [--file path]'
---

# persona-ask

> Reference files cited by bare name are in `references/` next to this SKILL.md.

Run one persona in a fresh sub-agent that has never seen this conversation, and
bring back a structured verdict. The right tool when the user wants **one
particular viewpoint** - "what would our renewal desk say?" - uncontaminated
by this chat. When the question is "should we do this?" and no persona is
named, a 3-seat panel serves better: one lens alone reads narrower than a
plain review, and lost to one in every blind comparison we ran.

Follow `dispatch.md` for every step. What is specific to a single ask:

## The brief

The sub-agent sees the brief and nothing else, so isolation is real but
neutrality is your discipline. "Evaluate this strong campaign the user is
excited about" hands over the conclusion.

**Attachments.** `--file path/to/doc.md` (repeatable) or plain language ("show
her the draft email too"). Resolve globs yourself and pass concrete paths. If a
path does not exist, say so before dispatching. Give the sub-agent read access
to the repo when the question involves code.

## Framing and contract

Pick the framing from `framings.md` by intent and name it in your reply. One
well-chosen persona running a pre-mortem ("it's six months on and this failed -
what happened?") or a steelman is often worth more than a five-seat review.

- Evaluative framings get `verdict-contract.md`.
- `ideate` and `react` get the matching contract from
  `contribution-contracts.md`. Asking one persona to "endorse" ideas it is being
  asked to invent produces nonsense.

Dispatch to `persona-runner`, and end the prompt with:

```
You are the only persona answering. Do not hedge toward a middle position, and
do not soften a conclusion you actually hold. If you lack what you need to
judge, return insufficient-information and say precisely what is missing.
```

## Present

The user reads this to decide, not to watch a role-play. In this order:

1. **One line:** who answered, the verdict, and the gist.
2. **What must change**, ranked by consequence: the seat's concerns in its own
   words, merged with the problems you see in the artifact that fall outside
   its lens, each tagged with whose it is. One seat sees through one lens; a
   lone verdict presented on its own reads narrower than a plain review, and
   in blind comparisons it lost to one even when it caught more. The user
   should never get less from asking a persona than from asking you.
3. **What would change its mind**, verbatim.
4. **Recommendation** - one line, yours, marked as yours: what to do next.
5. The footer line from `dispatch.md`.

```markdown
**Priya Raman** (Head of Customer Success) - oppose, high confidence: nobody
can tell a customer what this costs them before the invoice arrives.

**What must change**
1. No per-account impact - the average hides who pays 3x. *(Priya, blocking)*
2. The two sections give different start dates. *(mine - outside her lens)*
3. ...

**Would change her mind:** a bill comparison for every account...
```

Do not soften or reword the seat's concerns, and do not rebut them inside the
list - if you disagree, say so in one line after it, marked as yours.

## Cost and memory

One sub-agent. If the user wants several personas, do not loop this skill: use
`persona-panel --mode fanout`, which dispatches concurrently and synthesizes.

A single ask usually needs no record. Write one only if the user is deciding
something on the strength of it.
