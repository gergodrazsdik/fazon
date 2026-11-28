// SPDX-License-Identifier: GPL-3.0-or-later
// The fixture images a fixture can set a string prop to (docs/spec/story-matrix.md#content).
import type { FixtureImage } from "./types.js";

/**
 * The fixture images, by name: `square`, `wide` and `tall` by their shape, and `missing`, which
 * never loads, for a component's fallback. The adapter serves the first three from its package.
 */
export const fixtureImageNames: readonly string[] = ["square", "wide", "tall", "missing"];

/** Whether a fixture's prop value is a fixture image, `{ image: <name> }`. */
export function isFixtureImage(value: unknown): value is FixtureImage {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).length === 1 &&
    typeof (value as { image?: unknown }).image === "string"
  );
}
