# SEAL Lab · Link

Link starts with a task and a meeting city. Select a profile to see what that person can offer, why an action matches and what you could bring in return. A separate invitation composer creates a link you can send in your own chat.

[English edition](https://openclaw-d.github.io/sealgrowth/) · [中文](https://openclaw-d.github.io/sealgrowth/zh/)

## Development and publishing

Serve `link/` with `python3 -m http.server 8787 --bind 127.0.0.1 --directory link`. To regenerate the localized home pages and redirects, run `node tools/render-link.mjs`. Publish the contents of `link/` at the root of the existing `gh-pages` branch.

The map and [Chinese playground](https://openclaw-d.github.io/sealgrowth/lab/) use fictional profiles. The playground keeps its state in the browser. Share links put the three fields shown in the invitation preview in a URL fragment. Anyone with a copy of the link can read those fields. Recipients can copy a reply into the original conversation.

Earlier film and research sources are kept in `film/` and `site/` for reference.
