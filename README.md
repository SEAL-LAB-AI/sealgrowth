# SEAL LAB · Link

[World map](https://seal-lab-ai.github.io/sealgrowth/) · [中文](https://seal-lab-ai.github.io/sealgrowth/zh/) · [城市分区](https://seal-lab-ai.github.io/sealgrowth/zh/#districts) · [世界线](https://seal-lab-ai.github.io/sealgrowth/zh/#lines)

Link is a single-page simulation. The map, worldlines, people and activity log are four views of one goal. The two language entry URLs use the same code and browser storage. Older playground and invitation links still open in the app.

The map includes 18 priority districts in Beijing, Shanghai, Suzhou, Hangzhou, Hong Kong and Shenzhen. Each entry pairs an official source with a suggested first step. Selecting a district can create a route for the current goal using the active route’s base assumptions. District links preserve the selected city and district in either language.

## Model

A route has four editable milestones. Each uncompleted step consumes its duration on every attempt. Failures may be retried. All routes share one elapsed clock. Each displayed probability assumes spending all remaining time on that route. Probabilities across routes cannot be summed.

For the next step i with success rate p and cost d days, the chance of finishing in t days is

    P(i,t) = p × P(i+1,t−d) + (1−p) × P(i,t−d)

A completed goal has probability one. A route with insufficient time has probability zero. The simulator assumes independent attempts and constant per-attempt rates between edits. Event modifiers add percentage points and the result is bounded to 0–100%. Reusing an event name on the same step replaces its previous effect. Confirmed milestones are skipped. Route assumptions, people and scenarios are illustrative. No historical training or external predictions are used.

The log records assumptions, observed events, random draws and changes to the plan. It stores before-state snapshots for undo. Data lives in the current browser's local storage. Anyone with a shared invitation URL can read the three previewed fields in its fragment. No goal, contact list, private event log or scenario data is included in an invitation.

## Development

- Run `node tools/render-link.mjs` to generate localized entry metadata, the shared layout and legacy redirects.
- Run `node --test tools/test-link.mjs` for probability, branch and matching checks.
- Run `python3 -m http.server 8787 --bind 127.0.0.1 --directory link` to preview the public subtree.
- Publish only the contents of `link/` to the root of `gh-pages`. Sources from earlier film and research projects remain in `film/` and `site/`.

The country geometry in `link/assets/atlas.mjs` is derived from the public-domain Natural Earth 1:110m dataset via @d3-maps/atlas. Small areas can be selected using the menu even when their boundaries are absent at this scale. The map and connections are schematic.
