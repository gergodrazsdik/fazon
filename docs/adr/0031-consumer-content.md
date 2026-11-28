# 0031: `tokens` doesn't check the consumer's content

- Status: accepted
- Date: 2026-11-28
- Tracker: Q-0033, F-0044

## Context and problem statement

`tokens` checked every element under the component's roots, including what a story passes into a slot. In measured round 1, a Dialog whose body was given paragraphs failed `user-agent` on the paragraphs' `1em` margins, and the Buttons in its footer were checked as part of Dialog. So a component had to style content it doesn't own, such as with `:slotted(p)`, and a consumer's own markup would get the component's styles (Q-0033).

## Considered options

1. Check everything under the roots, as before, and have the conventions ask components to style slotted elements.
2. Leave the consumer's content out of `tokens`.

## Decision outcome

The maintainer chose option 2: the consumer's content isn't checked.

- **What counts:** the elements a story passes into a slot, and another component's elements, each with its descendants.
- **Paragraphs and icons:** the generated stories mark them `data-fazon-content`.
- **Other components:** a component node gets no marker, because a wrapper would change what `:slotted()` matches, and a fallthrough attribute can land on an inner element. Instead, a part root whose `data-part` names neither the component nor one of its parts is another component's.

### Consequences

- The [check catalogue](../spec/check-catalogue.md#tokens) and the [adapter boundary](../spec/adapter-boundary.md#fixtures-in-stories) say so, and the inspection reports `content` for each element.
- The other rendered checks still see the consumer's content: `a11y` checks what renders, `layout` how the component lays it out. A component used in a story is checked in its own stories.
- **Where styling still counts:** a component's declarations on slotted elements aren't checked by `tokens`, but `lint` still checks their values in the source. The component's own elements, such as a part that wraps the slot, are checked as before.
- **Not changed:** seeded defects can still target another component's part roots in a story (F-0046).

## More information

- [Check catalogue: tokens](../spec/check-catalogue.md#tokens), [adapter boundary: fixtures in stories](../spec/adapter-boundary.md#fixtures-in-stories)
- [ADR 0030](0030-marks-are-parts.md)
