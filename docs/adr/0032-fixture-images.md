# 0032: Fixture images

- Status: accepted
- Date: 2026-11-29
- Tracker: T-0060

## Context and problem statement

Avatar shows a picture, so its stories need one, and stories render fixtures only. A fixture could set text, icons and other components, but nothing an image's source could point to: a URL to the network would make the captures depend on it, and a consumer's own file would make the stories differ between libraries.

## Considered options

1. A fixture prop value `{ image: <name> }`, from a small set of images Fazon ships.
2. The same as a slot node too, rendering an `<img>`, for content such as a card's media.
3. Fixtures that name the consumer's own image files, as `icons` can name their own SVGs.

## Decision outcome

The maintainer chose option 1, with abstract images Fazon draws itself, under MIT-0.

- **The set:** `square`, `wide` and `tall` by their shape, and `missing`, which never loads, for a component's fallback. SPEC-009 accepts a fixture image only on a string prop, and only these names.
- **The files:** PNG files in the Vue adapter's package, which the stories import, so the Storybook build serves them offline; `missing` is an empty PNG data URL. The core knows the names, not the files.
- **The pictures:** a gradient, a disc in the centre and a band along the edges, so cropping and rounding show; no people, so no likeness or third-party licence questions.
- **The licence:** MIT-0, like template text, since they end up in adopters' Storybook builds and baselines.
- **Rendering:** the verifier waits until every image has loaded and decoded, or failed, before it inspects or captures a story.

### Consequences

- The [spec format](../spec/spec-format.md#fixtures), the [story matrix](../spec/story-matrix.md#content), the [adapter boundary](../spec/adapter-boundary.md#fixtures-in-stories) and the [license terms](../spec/licensing.md#what-fazon-writes-into-another-repository) say so, and both schemas accept the value.
- A slot node `{ image: … }` (option 2) can follow when a spec needs one.
- A second adapter ships the same files, or they move to a package both adapters depend on.
