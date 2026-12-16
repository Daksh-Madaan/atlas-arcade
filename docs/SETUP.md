# Atlas Arcade

Four static geography games share a single HTML entry point. The shelf opens immediately and each game loads its own data on first use. Scores and recent rounds live in the player's browser. There is no account service, database or API key.

## Run locally

Use Node.js 22 or newer and npm. In PowerShell, use npm.cmd if script execution is restricted.

```sh
npm ci
npm run dev
```

Open [the game shelf](http://localhost:5173). Set PORT to use a different local port.

## Check a release

```sh
npm test
npm run build
npm run test:browser
npm run preview
```

Stop the development server before starting preview on the same port. The browser test starts a separate loopback server on an available port. It uses an existing Chrome installation. Set BROWSER_CHANNEL to msedge to test with Microsoft Edge instead.

The data checks cover the country deck, question margins, unit parsing, flags and speech files. The browser checks run against the built site at three viewport sizes and exercise scoring, passes, spelling correction, playback readiness and route changes.

## Publish

For Vercel, use the repository root with the Other framework preset. The included vercel.json sets the build command to npm run build and the output folder to dist. Install development dependencies during the build. No environment variables are required.

For any other static host, upload only the contents of dist after building. Keep file names and subdirectories intact. The links #play, #flags, #words and #numbers are browser fragments and need no server rewrites. The local Node server is for development and preview.

## Assets and permissions

- Keep docs/credits.html, docs/numbers-credits.html, assets/pennants/LICENSE.txt and the font licences with the release.
- Sixteen of the 28 speech recordings are marked CC BY-NC or CC BY-NC-ND. Check the individual entries in docs/credits.html before monetising. Replace restricted recordings or obtain suitable permission for commercial use.
- The runtime uses local fonts, maps, audio and flags. The build creates WebP copies of the three active raster images and leaves their originals intact.
- scripts/assets.js defines the public files. Changes to an audio ID in data/word-deck.js must be accompanied by the matching MP3 and credit.
- The map data already ships with the project. scripts/prepare.cjs is an optional offline utility for regenerating country paths from Natural Earth shapefiles.
- Keep temporary downloads, local experiments and prior assets outside the deployment. The ignore files exclude known leftovers from source control and deployment.
