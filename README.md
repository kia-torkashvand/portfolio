# Tehran after dark

**[Explore the apartment](https://kia-torkashvand.github.io/portfolio/)** · [View portfolio](https://kia-torkashvand.github.io/portfolio/profile.html) · [نسخهٔ فارسی](https://kia-torkashvand.github.io/portfolio/profile-fa.html) · [Résumé PDF](https://kia-torkashvand.github.io/portfolio/Alikia-Torkashvand.pdf)

An interactive portfolio by **Alikia Torkashvand**. Walk through a rainy Tehran loft, follow the clues on the investigation board, open the project archive or sit down at the grand piano. A separate English and Persian reading path works without JavaScript or WebGL.

[![The piano, workstation and investigation board against Tehran’s night skyline](docs/loft.jpg)](https://kia-torkashvand.github.io/portfolio/)

| [Play the piano](https://kia-torkashvand.github.io/portfolio/?visit=piano) | [Try the workstation](https://kia-torkashvand.github.io/portfolio/?visit=desk) |
| --- | --- |
| [![The grand piano with its open journal and playable keys](docs/piano.jpg)](https://kia-torkashvand.github.io/portfolio/?visit=piano) | [![The workstation with an RGB keyboard and two displays](docs/workstation.jpg)](https://kia-torkashvand.github.io/portfolio/?visit=desk) |

[Open the project archive](https://kia-torkashvand.github.io/portfolio/?visit=archive) · [Follow the investigation](https://kia-torkashvand.github.io/portfolio/?visit=board) · [Make pasta](https://kia-torkashvand.github.io/portfolio/?visit=kitchen)

Built with TypeScript, Three.js, Web Audio and Vite. Playwright covers desktop, touch and network loading. The production build runs on a static host.

## Inside the workstation

- [Compare the UI Enhancer checks](https://kia-torkashvand.github.io/portfolio/?visit=desk&case=agent-uiEnhancer). Edit JSX to see why a spread attribute used to fail the file check. The browser reproduces both Python rules on text and never executes the input.
- [Trace a Mini Podcasts episode](https://kia-torkashvand.github.io/portfolio/?visit=desk&case=MPM12) through a model of the team's background tasks, [search a sample library](https://kia-torkashvand.github.io/portfolio/?visit=desk&case=library-manager), or [try a fictional playlist](https://kia-torkashvand.github.io/portfolio/?visit=desk&case=moonlit). Moonlit's source and data stay private.
- [Inspect the laptop](https://kia-torkashvand.github.io/portfolio/?visit=desk&case=engineering) for GitHub activity, test and deployment results, and current rendering measurements. Use the tabs to switch screens. Escape takes you back to the desk.

## Where to start in the code

| Feature | Implementation | What to look for |
| --- | --- | --- |
| Piano | [Input](src/ui/piano.ts) and [audio](src/audio/sound.ts) | How touch, keyboard and modeled keys share held notes and the sustain pedal |
| Rendering | [Scene construction](src/world/kit.ts) and [render loop](src/world/engine.ts) | How grouping objects by location affects draw calls and how frame timing adjusts resolution |
| Recruiter pages | [Shared data](src/content/profile.ts) and [HTML generation](scripts/reader.mjs) | How the two language versions are built without including the game runtime |
| Workstation | [Cases](src/content/cases.ts), [screens](src/world/monitors.ts) and [interactions](src/ui/showcase.ts) | How the two physical screens open detail views and share data with the recruiter pages |
| Testing | [Workstation](tests/showcase.mjs), [walkthrough](tests/walkthrough.mjs) and [loading](tests/loading.mjs) | How to verify a two-finger chord, the hidden studio and a visit with JavaScript disabled |

## Run locally

Use Node 22 and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Use an HTTP server for the production directory as well. Opening index.html as a local file will block module loading in most browsers.

## Two ways to explore

Open `profile.html` for the English portfolio or `profile-fa.html` for Persian. Both pages are built from the same profile data, work without client JavaScript and skip the 3D scene. The case studies link directly into the apartment. Use `?visit=desk`, `?visit=piano` or `?visit=archive` on the home URL to skip the opening. Append `&lang=fa` for Persian. The hidden studio still requires its book.

The renderer batches repeated geometry by room and shares an atlas for small labels. Open **Room guide → How it runs** in different areas to inspect draw calls, triangle count, drawing resolution and the median browser frame interval. The values are snapshots from this browser. Frame intervals come from up to 240 recent samples under 500 ms.

### Engineering data

The [Pages build](.github/workflows/pages.yml) requests a public [GitHub snapshot](scripts/engineering.mjs) before bundling. Run `npm run snapshot` to update the local copy explicitly. If GitHub is unavailable during deployment, the build keeps the dated copy in `src/content/engineering.json`.

Contributions cover 365 days of the public calendar, with a grid for the latest 84 days. The repository count includes public forks. Language counts use the primary language of each original public repository reporting one. The test result comes from the UI Enhancer test job, and the deployment status comes from the portfolio's GitHub Pages environment.

The room renders immediately from the snapshot. Opening the laptop checks just the test and deployment results in the background. Successful checks are cached locally for 30 minutes. A failed request leaves the dated results visible. Rendering data is measured locally and stays on the visitor's device.

## Production

The [Pages workflow](.github/workflows/pages.yml) builds every push to `main`, verifies the files and relative links, and publishes only `dist/`. Use the [Actions log](https://github.com/kia-torkashvand/portfolio/actions/workflows/pages.yml) to inspect a deployment.

```sh
npm run build
node scripts/check-site.mjs
npm run preview
```

Publish only the contents of `dist/` on an HTTPS static host. The HTML, assets, media, mark, license notices and public PDF should share a root. Relative paths also support subdirectories with a trailing slash. No router rewrites, external APIs, external fonts, analytics, or environment variables are required.

Use gzip or Brotli for JS, HTML, SVG and CSS. Cache fingerprinted files under `assets/` long term. Revalidate the three HTML files, the PDF and media filenames on subsequent visits. The editable workstation renders user code inside a sandboxed iframe with a separate content security policy. If the host sets its own policy, check the editor before launch.

Keep private files, `.tools/`, test artifacts and `node_modules/` off the web server. The public résumé and front end omit the phone number. The audio banks ship in JS chunks to avoid automatic MP3 interception by download managers. The typewriter opens Gmail in a new tab with the destination, subject and message filled in. The visitor may need to sign in and must choose Send. The message is included in the Gmail URL. The portfolio has no mail server and saves no drafts to disk.

## Update the portfolio

- `src/content/profile.ts` contains bilingual copy, work history, project links, skills, name and email. The public work description and dates are shared by the site and the PDF. `src/ui/resume.ts` renders the accessible HTML version.
- `public/media/portrait.jpg` is the square portrait shared by the HTML résumé and the last case on the investigation board. The PDF is separate.
- Run `npm run resume` to generate the one-page English PDF. It links to the live portfolio and public repositories. To change hosts, edit `portfolioUrl` in `src/content/profile.ts` before regenerating the PDF and replace the preview links in this README. Run the build again afterwards.
- Add personal recordings under `src/audio/piano/` using MP3, M4A or OGG filenames as titles. Restart Vite or rebuild after adding tracks. The piano works as a playable keyboard without a recording. Each uploaded recording adds to the initial transfer and decoded audio memory.
- The eight project drawers use the order in `projects`. The optional `thumbnail` field selects one of the five web previews in `public/media/site0.webp` through `site4.webp`. Only public projects have source or demo links.
- The artwork on the title screen and the city backdrop are separate from the 3D floor plan. Object geometry, lighting and materials live in `src/world/`. Edit stops and collision bounds together in `layout.ts`. See `study.ts` for the archive, `workstation.ts` for the desk and RGB keyboard, `investigation.ts` for the case files, `bedroom.ts` for the mezzanine, `typewriter.ts` for the writing desk and `achievements.ts` for the display cabinet. TV vignettes are in `films.ts`.
- `src/main.ts` connects the home screen, settings, inputs, guide and runtime. `src/ui/activities.ts` manages the interactive objects. `src/audio/sound.ts` loads clips and mixes them relative to the visitor.

## Controls

Use WASD to move and hold Shift to run. Click and drag to look around or use the arrow keys. Press F for continuous pointer lock. F or Escape releases the cursor. Aim at a gold diamond and press E or click a marker. On touch devices use the thumbstick and drag to look.

Scroll in the room to visit the next stop. At the investigation board, archive, library, achievements cabinet or kitchen, scrolling moves through that activity. Escape returns to the room. M opens the room guide. The telescope by the window is decorative.

In the library, select Docker under Tools to unlock the studio. Choosing another title or putting the book away locks it again. Use Close the bookshelf in the studio to return to the library. Leaving the studio also closes the passage.

Inside the studio, rotate the nine tiles to connect the input to the output through every tile. Use clicks, taps, digits 1–9 or arrow keys and Enter. Solving Night Shift unlocks a medal in Achievements and After Hours lighting in the room guide. The best turn count and lighting choice stay in that browser.

In the kitchen, scroll down or swipe up once per action. Reverse the gesture to rewind. The up and down arrows work as well. Reduced motion shows the completed pose for each step.

At the writing desk, select the name or message field. Type normally or click the typewriter keys. The sheet previews the latest lines. Open draft in Gmail includes the entire letter. Contact links on the start screen and résumé also open Gmail. Both use `src/ui/gmail.ts`.

On the piano use A S D F G H J K for one octave and W E T Y U for the accidentals. Hold multiple keys to play chords. Use Space for the pedal, Sustain to latch it and − or + to shift registers. Choose Closer view and drag across the 3D keys to play them. Piano recordings remain optional.

The developer desk accepts physical keystrokes while editing and clicks on the 3D keys. The terminal supports `help`. Ctrl/Cmd+S refreshes the preview. Exit a short film to let it keep playing on the TV. The TV menu has a stop button.

## Check a release

```sh
npm run build
npx playwright install chromium
npm test
```

Tests also support installed Chrome by default if the Playwright browser is absent. Set CHROME_CHANNEL to override. The PDF generator uses the same browser selection.

The walkthrough covers desktop keyboard movement, camera bounds, resume navigation, RTL and touch layout, the board, bookshelf puzzle, editor, terminal, piano, cooking, writing desk, achievements cabinet, bedroom, and TV. The browser intercepts the outgoing Gmail request locally to check the compose fields. The loading test simulates 5 Mbps with 100 ms latency, checks for late asset requests and exercises the résumé fallback without WebGL 2. It also checks the standalone profiles without JavaScript and a direct link into the piano. Screenshots are written to `artifacts/`. Use `?profile` in a production preview for `window.portfolioStats`. The setup array reports texture loading, model construction, shader compilation and first render submission in milliseconds. Frame intervals are browser animation frame timings, not GPU timestamps.

Adaptive quality changes the drawing buffer resolution as frame times change. Graphics settings can override it. Reduced motion skips the opening and removes camera easing, head movement and animated rain. The résumé remains available if WebGL 2 fails. A local browser benchmark and a simulated touch viewport do not predict every phone, GPU or network.

## Media and credits

- The opening artwork, city backdrop and the background of The Crossing were generated for this project. The real-time room is modeled in code.
- Rain, the chase, Western and guitar cues were generated with Sound. The 12-second TV loops use original illustrated scenes. The Crossing uses the existing guitar cue. Midnight Run adds a Web Audio siren to its soundtrack. The game names label the developer’s interests.
- Poly Haven [Brick Wall 02](https://polyhaven.com/a/brick_wall_02), [Wood Floor Deck](https://polyhaven.com/a/wood_floor_deck), [Dark Wood](https://polyhaven.com/a/dark_wood) and [Wood Table 001](https://polyhaven.com/a/wood_table_001) supply the [CC0](https://polyhaven.com/license) surface textures.
- Project previews come from Alikia’s linked GitHub Pages demos. The two mobile screenshots are from the [Mini Podcasts team repository](https://github.com/Revisto/MPM12) for the Sharif University marathon.
- Three.js, Lucide, Cormorant Garamond, Manrope and Vazirmatn notices ship in `public/licenses.txt`. The Three.js version is pinned because the range-aware lighting optimization uses its Phong shader chunk.
- The [community performance guide](https://github.com/cesartevisual/threejs-skills/tree/main/skills/threejs-performance) was used during local development. It is outside the runtime.
