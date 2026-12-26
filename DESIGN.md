# Muzix / Design and delivery

Muzix is a Discord music bot. The first view should answer three questions in order. What does it do? How does it look in a channel? Where do I add it? Use the energy of a Japanese record sleeve with the alignment and restraint of a Swiss concert poster. The silver-haired mascot and crimson mark carry the identity.

## Baseline audit

- Vite 8, React 19, React Router 7, Tailwind 4 via PostCSS, ESLint 10. StrictMode, three lazy page modules, BrowserRouter and Vercel's SPA rewrite. Preserve the public verification file and meta tag. No app backend, auth handlers, live bot command registry, telemetry feed, checkout or test scripts in this repository.
- Before the redesign, 22 of 65 JS/JSX/CSS sources were reachable from main.jsx including a conditional hero wave import. Old 3D, pinned-story, CTA and hero experiments are separate from the rendered experience. Do not wire them back into the entry point. The previous shader chunk was 1,124,299 bytes before compression. The global canvas and forced counter competed with the first view.
- Old index.css mixed global dark rules, hidden scrollbars and legacy animation classes with anime-theme.css overrides. The 990px minimum phone hero, absolutely positioned art and fixed heading sizes risked overlap. The floating menu, multiple reveal systems and timed route lock made navigation less predictable.
- Keep the hero wave, auxiliary green and blue variants, concert, portrait, logo hug and original mark unchanged. Use smaller transparent derivatives for small targets. The original PNG mark was about 539 KiB. Album covers and song metadata are fictional demo content. Do not surface unverified testimonials, audience figures or additional commands.
- Source of truth for external URLs is editorialData.js and the existing Top.gg vote destination. Preserve the original OAuth URL including its permissions and scopes, Web Player and Hollow Hearts links. The README's older support shortcut is not the current product link.

## Composition and type

| Token | Value | Role |
| --- | --- | --- |
| paper, surface | #F8F7F5, #FFFFFF | site canvas and demo surfaces |
| ink, muted | #151515, #626262 | headings and secondary copy |
| crimson, deep, blush | #D41446, #AA1037, #F9E9EE | action, active state, artwork field |
| line | #E3E1DE | 1px structural rules |
| night, charcoal | #111113, #1A1A1D | story, premium, footer and controls |

Use local Geist Variable for headings, body and navigation. Keep tracking neutral and use weight, optical line height and deliberate wraps for density. Instrument Serif italic emphasizes one phrase. Geist Mono is reserved for metadata, time and commands. Fluid type uses container-relative clamps with small-screen floors. Desktop targets are display 96–160px, hero 80–128px when it fits, sections 64–96px, panels 32–48px, body 17–20px, navigation 15–16px and metadata 11–13px. Allow long labels to wrap before truncation.

Center a maximum 1680px of content with 5% side margins, 20px on mobile. Use 12 columns at desktop, 8 on tablet, 4 on mobile. Gutters range from 20 to 32px, with 24px in the feature grid. Section space ranges from 120–180px on desktop and 64–96px on mobile. Let full-bleed color fields run to the edge. Use 8–16px corners for controls and 20–28px for genuine product panels. No decorative glass, artificial loading, cursor effects or random floating elements.

## Rendering contract and implementation order

1. Foundation. Keep the Vite entry, routing and deployment settings. Load only necessary font subsets. Apply shared tokens, focus rings and grid in index.css. Run MotionConfig and SmoothScrollProvider once around the shell. Keep native scrollbars, keyboard and touch.
2. Shell. One continuous header with visible desktop links and a native modal mobile menu. Preserve Escape, focus return, background lock, route dismissal and offsets. Footer carries the closing invite, Web Player, legal links, developer credit, Top.gg and Back to Top.
3. Home. Keep #home, #about, #sound-guide, #overlap, #stats, #features, #creator and #timeline reachable. Compose one typographic invitation and one mascot-led Discord embed. A silent local demo owns play/pause, seek, skip, queue, playlist, autoplay and lyric position. User actions drive it. Keep commands discoverable even without motion.
4. Story. Move from a typed /play request into an embed and finally a shared queue. Use a single sticky desktop scene and normal stacked frames for reduced motion, small widths or short screens. Visual examples have no live connection.
5. Feature lab. Use customized Magic UI grid, animated list and beam from the manual registry. Arrange playback/queue 8+4, filters/playlists 5+7, lyrics/autoplay 4+8 with 540/480/420px minimum row heights on wide screens. Collapse by available width. Keep actions visible on touch. No unverified ticker, duplicate fade or autoplaying marquee.
6. Command directory. Use only the six slash names documented in editorialData.js. Preserve favourites and server control descriptions as capabilities. Show only documented syntax, separate general bot permissions from user permissions and flag missing option details. Provide search, categories, copy, keyboard expansion and empty states.
7. Premium. Single server, Muzix 2 and Muzix 3 together. Weekly INR 15, monthly 49, yearly 399, lifetime 999. Annual savings are INR 189 compared with twelve monthly purchases. Select duration, join Hollow Hearts, tag a developer there and follow their activation instructions. Defer unspecified renewal details to support. Keep #how-to-buy reachable without persisting a hash.
8. Docs. Preserve About, Core Features, Guide, Terms and Privacy including dates and Google sign-in language. Route state opens the appropriate section before scrolling. Keep legal content intact.
9. Release. Exercise direct and in-app routing, browser history restoration, anchors, keyboard, mobile menu, reduced motion, clipboard denial and interactive demo state. Build, lint and check local production pages at 320, 360, 390, 430, 768, 1024, 1280, 1366, 1440 and 1920px. Audit performance and accessibility separately from visual review. Keep technical limitations in the release report.

## Motion rules

- Primary easing [0.22, 1, 0.36, 1], secondary [0.76, 0, 0.24, 1]. Micro feedback 180–250ms, buttons 250–350ms, section transitions 600–850ms, headline 800–1100ms and stagger 50–90ms.
- Use a single ReactLenis root with automatic frame management, native touch and nested scroll support. Keep Motion scroll values out of component state. Use position sticky for the story and no forced stops.
- Reserve TextReveal and ParallaxImage for the opening, MaskedImageReveal for select artwork, Reveal and StaggerContainer for secondary entrances, AnimatedLink and MagneticButton for navigation and actions. PageTransition and ScrollProgress have one owner each. Animate separate wrappers for unrelated transforms. Avoid stacking reveal effects.
- Keep controls usable on first paint. Reduced motion renders final frames, disables decorative movement and uses native scrolling. Motion should never be necessary to read product or policy information. Interactive controls have focus indicators and a target of at least 44px.

## Production audit

Lighthouse 13.9.1, mobile simulation, local Vite production preview in headless Edge. Single-run lab results, not real-user data.

| Route | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| / | 91 | 100 | 100 | 100 | 0.9 s | 3.5 s | 80 ms | 0 |
| /premium | 97 | 100 | 100 | 100 | 0.9 s | 2.5 s | 50 ms | 0 |
| /docs | 96 | 100 | 100 | 100 | 0.9 s | 2.8 s | 30 ms | 0 |

- The initial home result was 76, with 5.0 s LCP. The final build preloads only the matching homepage mascot, uses the 138 KB transparent WebP instead of 326 KB on phones, and limits utility generation to active sources. Home LCP remains the main optimization opportunity. Verify over a production CDN before reducing image quality further.
- Playwright checked the three routes at 320, 360, 390, 430, 768, 1024, 1280, 1366, 1440 and 1920 CSS pixels in reduced motion. No horizontal page overflow, overflowing measured content blocks or standalone controls under the 42px height test threshold. Inline documentation links excluded. Tested the three sticky stages separately at 1440px with motion on.
- Desktop flows passed for the queue, playback, categories, empty search, clipboard copy, filter presets, playlist, autoplay, all four prices, browser history, legal navigation and back to top. Mobile touch emulation at 390px passed menu focus, Escape, dismissal, routing, plan selection and privacy expansion. Commands landed at 84px on mobile and 101px on desktop.
- Axe WCAG 2.0 and 2.1 A/AA checks returned zero violations on initial views of all three routes at 360 and 1440px. This is not a manual screen reader review. Physical phones, Safari, Firefox, production latency and live Discord account actions were not tested. The JavaScript project has no configured type-check or browser test script.
- Local UI adaptations follow Magic UI's [Bento Grid](https://magicui.design/docs/components/bento-grid), [Animated List](https://magicui.design/docs/components/animated-list) and [Animated Beam](https://magicui.design/docs/components/animated-beam). The MIT notice ships in public/magic-ui-license.txt.
