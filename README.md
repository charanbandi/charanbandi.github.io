# Charan Bandi

[Portfolio](https://charanbandi.dev/) · [GitHub Pages](https://charanbandi.github.io/) · [Public résumé](https://charanbandi.github.io/resume.pdf)

The three keys on the desk print postcards about my work, education and life outside engineering. Scroll to read, press the moon for the night shift or use the keyboard shortcuts.

| Key | Action |
| --- | --- |
| 1, 2, 3 | Cycle through Career, School and About Me |
| 4 | Browse all twelve prints |
| Left or right | Change the current print |
| Escape | Close a dialog or reset the machine |

## GitHub Pages

The homepage and portfolio routes forward visitors to [charanbandi.dev](https://charanbandi.dev/). The workflow publishes only the files in `pages/`, the résumé and the routes in `scripts/redirects.mjs`. Add `pages/example/index.html` to host a separate site at `/example/`. TaleSauce stays in its own repository.

The full studio below remains available as a snapshot. Portfolio updates are deployed separately to Vercel.

## Development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [localhost](http://localhost:3000/). Story text lives in `lib/postcards.ts`, `lib/work.ts` and `components/Delivery.tsx`. The operator and machine are in `components/Operator.tsx` and `components/Machine.tsx`. The scroll curves and timeline are in `lib/journey.ts`.

```sh
npm run typecheck
npm test
SITE=http://localhost:3000 npm run check:browser
```

The browser suite uses Google Chrome and includes reduced motion, mobile layouts, dark mode and accessibility checks.

## Publishing

- A push to `main` runs the [Pages workflow](.github/workflows/deploy.yml) in a clean checkout. Both résumé URLs serve the file from `public/resume.pdf`.
- Vercel runs the standard Next.js build with `npm run build`. The canonical site is [charanbandi.dev](https://charanbandi.dev/). Vercel Web Analytics loads on Vercel deployments only.
- Keep the public résumé free of private contact information.

## Credits and decisions

Charan Bandi supplied the portrait, résumé, background and the [TaleSauce](https://github.com/charanbandi/TaleSauce) project. Its illustrations and demo remain subject to the original project terms. The cabinet and twelve postcard illustrations were created with OpenAI Image Generation. The travel scenes are illustrations. The operator is an original articulated Three.js character. Instrument Sans is self-hosted under its SIL Open Font License.

Marks identify places where Charan worked or studied. The [Gen](https://www.gendigital.com/media/vhaja1ps/logo.svg), [Norton](https://www.gendigital.com/media/1qrdyp4o/nortonlogo-dark.svg) and [LifeLock](https://www.gendigital.com/media/qxudkqal/lifelocklogo-horizontal-dark-2-color-web.svg) artwork comes from Gen. [Cyient](https://www.cyient.com/media_140a986afb53e17c7fd9e7058b3df2f3574dc4f47.png?width=800&format=webp) and [George Mason](https://www.gmu.edu/themes/custom/sf_mason_2024/logo.png) supply their own wordmarks. The [GITAM admissions crest](https://static.npfs.co/accounts/7250/config/favicon_1790849984.png) appears beside the university name.
