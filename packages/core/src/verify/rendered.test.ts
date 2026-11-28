// SPDX-License-Identifier: GPL-3.0-or-later
import { access, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { element, fixtureTokenIndex, style } from "../checks/test-support.js";
import { baselinePath, formatBaselinesRecord } from "../checks/visual.js";
import type { Story } from "../matrix/types.js";
import type { TokenIndex } from "../tokens/build.js";
import type { VerifyComponent } from "./components.js";
import { setByProps } from "./reflected-states.js";
import {
  knownPartNames,
  runRenderedChecks,
  storybookIndexProblems,
  type RenderedStory,
  type StoryRenderer,
} from "./rendered.js";
import { exampleButton, image, otherImage, png } from "./test-support.js";

let index: TokenIndex;
let button: VerifyComponent;
let root: string;
let baselines: string;
let runDir: string;

beforeAll(async () => {
  index = await fixtureTokenIndex();
  const spec = { ...(await exampleButton()).spec };
  delete (spec as { tokens?: unknown }).tokens;
  // Without its token rules: the recorded elements have no styles to meet them.
  button = await exampleButton({ spec });
});
beforeEach(async () => {
  root = await mkdtemp(path.join(tmpdir(), "fazon-rendered-"));
  baselines = path.join(root, "baselines");
  runDir = path.join(root, ".fazon/runs/r");
  await mkdir(runDir, { recursive: true });
});
afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

/** A rendered Button that passes every rendered check: a labelled button with the spec's ARIA attributes. */
function rendered(capture = png(4, 4)): RenderedStory {
  return {
    inspection: {
      viewport: { width: 1024, height: 768 },
      frame: {
        selector: "[data-fazon-frame]",
        box: { x: 0, y: 0, width: 132, height: 72 },
        contentBox: { x: 16, y: 16, width: 100, height: 40 },
      },
      elements: [
        element({
          role: "button",
          name: "Save changes",
          nameSource: "contents",
          aria: { "aria-busy": "true", "aria-disabled": "true" },
          styles: { matched: [], inherited: [] },
        }),
      ],
    },
    axe: { version: "4.14.1", violations: [], incomplete: [] },
    capture: { png: capture, clip: { x: 0, y: 0, width: 2, height: 2 }, deviceScaleFactor: 2 },
  };
}

/** The render with the story's state reflected on the Button, as `data-<state>` (MATRIX-005). */
function reflecting(story: Story, render: RenderedStory): RenderedStory {
  if (!setByProps(button.spec, story.state)) return render;
  const elements = render.inspection.elements.map((e) =>
    e.partRoot && e.part === "Button" ? { ...e, states: [...e.states, story.state.name] } : e,
  );
  return { ...render, inspection: { ...render.inspection, elements } };
}

function renderer(render: (story: string, theme: string) => RenderedStory = () => rendered()): StoryRenderer {
  return { render: (_component, story, theme) => Promise.resolve(reflecting(story, render(story.name, theme))) };
}

const run = (overrides: Partial<Parameters<typeof runRenderedChecks>[0]> = {}) =>
  runRenderedChecks({
    components: [button],
    allComponents: [button],
    named: false,
    renderer: renderer(),
    index,
    baselinesDir: baselines,
    image,
    runDir,
    ...overrides,
  });

const statuses = (result: Awaited<ReturnType<typeof run>>) => result.checks.map((c) => [c.check, c.status]);

describe("the rendered checks", () => {
  it("render every story in every theme, pass, and keep each capture under captures/", async () => {
    const seen: string[] = [];
    const result = await run({
      renderer: renderer((story, theme) => {
        seen.push(`${story} ${theme}`);
        return rendered();
      }),
    });
    expect(seen).toHaveLength(27 * 2);
    expect(statuses(result)).toEqual([
      ["a11y", "pass"],
      ["tokens", "pass"],
      ["layout", "pass"],
      ["visual", "pass"],
    ]);
    expect(result.stories.every((s) => s.status === "new")).toBe(true);
    await access(path.join(runDir, "captures/dark/button/label--variant-primary--size-md--hover.png"));
  });

  it("skip a component with a spec but no root file yet, whose stories the Storybook build doesn't have", async () => {
    const manifest = button.manifest;
    if (manifest === undefined) throw new Error("The example Button has no manifest.");
    const [first] = manifest.stories;
    if (first === undefined) throw new Error("The example Button has no stories.");
    const badge: VerifyComponent = {
      ...button,
      name: "badge",
      spec: { ...button.spec, name: "Badge" },
      generated: false,
      manifest: {
        ...manifest,
        component: "Badge",
        stories: [{ ...first, name: "badge--empty--default", storybookId: "badge--empty-default" }],
      },
    };
    const seen: string[] = [];
    const result = await run({
      components: [button, badge],
      allComponents: [button, badge],
      storybookIndex: new Map([["Button", (button.manifest?.stories ?? []).map((s) => s.storybookId)]]),
      renderer: {
        render: (component, story, theme) => {
          seen.push(`${component.name} ${story.name} ${theme}`);
          return Promise.resolve(reflecting(story, rendered()));
        },
      },
    });
    expect(statuses(result)).toEqual([
      ["a11y", "pass"],
      ["tokens", "pass"],
      ["layout", "pass"],
      ["visual", "pass"],
    ]);
    expect(seen).toHaveLength(27 * 2);
    expect(seen.every((s) => s.startsWith("button "))).toBe(true);
  });

  it("compare with the baselines: unchanged, changed with a diff image, orphans, and renamed pairs", async () => {
    const story = "button--label--variant-primary--size-md--default";
    const changed = "button--label--variant-secondary--size-md--default";
    const write = async (file: string, bytes: Uint8Array | string) => {
      await mkdir(path.dirname(path.join(baselines, file)), { recursive: true });
      await writeFile(path.join(baselines, file), bytes);
    };
    await write("fazon.json", formatBaselinesRecord(image));
    for (const s of button.manifest?.stories ?? []) {
      if (s.name === "button--with-icon--variant-primary--size-md--default") continue;
      for (const theme of ["light", "dark"]) await write(baselinePath(theme, "button", s.name), png(4, 4));
    }
    await write(baselinePath("light", "button", changed), png(4, 4, { x: 1, y: 1, rgb: [0, 0, 0] }));
    // The with-icon story's old name, in light only, with its pixels.
    await write("light/button/icon--variant-primary--size-md--default.png", png(4, 4, { x: 2, y: 2, rgb: [9, 9, 9] }));
    await write("light/button/notes.txt", "not a baseline");

    const result = await run({
      renderer: renderer((name) =>
        rendered(
          name === "button--with-icon--variant-primary--size-md--default"
            ? png(4, 4, { x: 2, y: 2, rgb: [9, 9, 9] })
            : png(4, 4),
        ),
      ),
    });
    const visual = result.checks.find((c) => c.check === "visual");
    expect(visual?.status).toBe("fail");
    expect(visual?.findings.map((f) => [f.rule, f.story ?? f.file, f.theme])).toEqual([
      ["changed", changed, "light"],
      ["orphan", "light/button/icon--variant-primary--size-md--default.png", undefined],
      ["orphan", "light/button/notes.txt", undefined],
    ]);
    const diff = visual?.findings[0]?.evidence ?? "";
    expect(diff).toBe("captures/light/button/label--variant-secondary--size-md--default.diff.png");
    await access(path.join(runDir, diff));
    expect(result.stories.find((s) => s.story === story && s.theme === "light")?.status).toBe("unchanged");
    expect(result.orphans).toEqual([
      {
        path: "light/button/icon--variant-primary--size-md--default.png",
        renamedTo: "light/button/with-icon--variant-primary--size-md--default.png",
      },
      { path: "light/button/notes.txt" },
    ]);
    expect(
      result.stories.find(
        (s) => s.story === "button--with-icon--variant-primary--size-md--default" && s.theme === "light",
      ),
    ).toMatchObject({ status: "new", renamedFrom: "light/button/icon--variant-primary--size-md--default.png" });
    expect(
      result.stories.find(
        (s) => s.story === "button--with-icon--variant-primary--size-md--default" && s.theme === "dark",
      )?.renamedFrom,
    ).toBeUndefined();
  });

  it("report only the named components' orphans when the run names components", async () => {
    await mkdir(path.join(baselines, "light/tabs"), { recursive: true });
    await writeFile(path.join(baselines, "light/tabs/x.png"), png(2, 2));
    await writeFile(path.join(baselines, "fazon.json"), formatBaselinesRecord(image));
    expect((await run({ named: true })).orphans).toEqual([]);
    expect((await run({ named: false })).orphans).toEqual([{ path: "light/tabs/x.png" }]);
  });

  it("compare nothing when the baselines were made with another image (image)", async () => {
    await mkdir(baselines, { recursive: true });
    await writeFile(path.join(baselines, "fazon.json"), formatBaselinesRecord(otherImage));
    const result = await run();
    expect(result.checks.find((c) => c.check === "visual")?.findings.map((f) => f.rule)).toEqual(["image"]);
    expect(result.stories.every((s) => s.status === undefined)).toBe(true);
  });

  it("end in error when a story can't be rendered, with the other stories' findings kept", async () => {
    const result = await run({
      renderer: renderer((story) => {
        if (story.endsWith("--hover")) throw new Error("the browser crashed");
        return rendered();
      }),
    });
    expect(statuses(result).map(([, status]) => status)).toEqual(["error", "error", "error", "error"]);
    expect(result.checks[0]?.message).toMatch(/the browser crashed/);
    // Four hover stories: one per variant, and the forced ghost one.
    expect(result.stories.length).toBe((27 - 4) * 2);
  });

  it("end in error when a story carries a data-part that names no known part (MATRIX-004)", async () => {
    const result = await run({
      renderer: renderer(() => {
        const base = rendered();
        const label = element({ selector: '[data-part="ButtonLabel"]', part: "ButtonLabel", parent: 0 });
        return { ...base, inspection: { ...base.inspection, elements: [...base.inspection.elements, label] } };
      }),
    });
    expect(statuses(result).map(([, status]) => status)).toEqual(["error", "error", "error", "error"]);
    expect(result.checks[1]?.message).toMatch(
      /MATRIX-004: data-part="ButtonLabel" names neither Button, one of its parts, nor a component in its uses/,
    );
    expect(result.checks[1]?.findings).toEqual([]);
  });

  it("run the checks on each render: an axe violation, and spec-aria across the stories", async () => {
    const result = await run({
      renderer: renderer(() => {
        const base = rendered();
        return {
          ...base,
          inspection: { ...base.inspection, elements: base.inspection.elements.map((e) => ({ ...e, aria: {} })) },
          axe: {
            version: "4.14.1",
            violations: [
              {
                id: "button-name",
                help: "Buttons must have discernible text",
                helpUrl: "",
                nodes: [{ selector: "button", part: "Button", summary: "" }],
              },
            ],
            incomplete: [],
          },
        };
      }),
    });
    const a11y = result.checks.find((c) => c.check === "a11y");
    const rules = new Set(a11y?.findings.map((f) => f.rule));
    expect([...rules].sort()).toEqual(["button-name", "spec-aria"]);
    expect(a11y?.findings.find((f) => f.rule === "spec-aria")?.file).toBe("specs/button.md");
  });

  it("look a pseudo-element's finding up by its originating element, for exemptions", async () => {
    const result = await run({
      renderer: renderer(() => {
        const base = rendered();
        const [first] = base.inspection.elements;
        if (first === undefined) throw new Error("The rendered Button has no element.");
        const mark = style("author", { content: '""', "background-color": "#ff0000" }, { selector: ".button::before" });
        const pseudoElements = [{ pseudo: "::before" as const, styles: { matched: [mark], inherited: [] } }];
        return { ...base, inspection: { ...base.inspection, elements: [{ ...first, pseudoElements }] } };
      }),
    });
    const finding = result.checks.find((c) => c.check === "tokens")?.findings[0];
    expect(finding).toMatchObject({ rule: "raw-value", selector: '[data-part="Button"]::before', part: "Button" });
    if (finding === undefined) throw new Error("No tokens finding.");
    expect(result.elements?.(finding, "Button")).toEqual({ instance: 0, states: [] });
  });
});

describe("MATRIX-003", () => {
  it("holds when the Storybook build has exactly the manifest's stories", () => {
    const ids = button.manifest?.stories.map((s) => s.storybookId) ?? [];
    expect(storybookIndexProblems(button, new Map([["Button", ids]]))).toEqual([]);
    expect(storybookIndexProblems(button, new Map([["Button", [...ids.slice(1), "button--extra"]]]))).toEqual([
      `MATRIX-003 Button: the Storybook build has no story ${ids[0] ?? ""}`,
      "MATRIX-003 Button: the Storybook build has a story button--extra the manifest doesn't list",
    ]);
  });

  it("stops a component's stories from rendering when it doesn't hold", async () => {
    const result = await run({ storybookIndex: new Map([["Button", []]]) });
    expect(result.stories).toEqual([]);
    expect(result.checks.every((c) => c.status === "error")).toBe(true);
  });
});

describe("MATRIX-005", () => {
  it("ends the rendered checks in error when a state set by props isn't reflected, with the story in the message", async () => {
    const result = await run({
      renderer: {
        render: (_component, story) =>
          Promise.resolve(story.state.name === "loading" ? rendered() : reflecting(story, rendered())),
      },
    });
    expect(statuses(result).map(([, status]) => status)).toEqual(["error", "error", "error", "error"]);
    const message = result.checks[0]?.message ?? "";
    expect(message).toMatch(/^3 states aren't reflected: MATRIX-005 button--label--variant-primary--size-md--loading/);
    expect(message).toContain("doesn't carry data-loading");
    // Every story rendered, so the other checks' findings and the captures are kept.
    expect(result.stories).toHaveLength(27 * 2);
  });
});

describe("knownPartNames", () => {
  it("holds the component's and its parts' names, and those of the components it uses, transitively", () => {
    const of = (name: string, parts: string[], uses?: string[]): VerifyComponent => ({
      ...button,
      name: name.toLowerCase(),
      spec: {
        ...button.spec,
        name,
        parts: Object.fromEntries(parts.map((p) => [p, { parent: name }])),
        ...(uses === undefined ? {} : { uses }),
      } as VerifyComponent["spec"],
    });
    const icon = of("Icon", []);
    const btn = of("Button", [], ["Icon"]);
    const card = of("Card", ["Header", "Body"], ["Button", "Badge"]);
    expect([...knownPartNames(card, [icon, btn, card])].sort()).toEqual(
      ["Badge", "Body", "Button", "Card", "Header", "Icon"].sort(),
    );
  });
});
