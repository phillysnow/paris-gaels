# Paris Gaels GAA

The website of Paris Gaels GAA: Gaelic football, hurling, camogie and Gaelic handball in Paris since 1995.

The site has one job: show who the club is to three audiences.

- **New players** → the Play page (`/fr/jouer`, `/en/play`)
- **Sponsors** → the Sponsor page (`/fr/sponsoriser`, `/en/sponsor`)
- **Mairies and sports associations with pitches** → the Pitches page (`/fr/terrains`, `/en/pitches`)

The homepage is a game: visitors kick a Gaelic football over the bar under the Eiffel Tower, and each score reveals one of the three audiences.

## Stack

- [Next.js](https://nextjs.org) (App Router) with Tailwind CSS v4
- [Prismic](https://prismic.io) for all content, in French (`fr-fr`, master) and English (`en-gb`)

## Develop

```bash
npm install
npm run dev
```

```bash
npm test
```

## Content model

| Type | Kind | Route | Slices |
| --- | --- | --- | --- |
| `home` | Page type, single | `/:lang` | GameHero, Doors, Statement, PhotoStrip, CtaBand |
| `page` | Page type, repeatable | `/:lang/:uid` | PageHero, LineSteps, Sports, Venues, Packages, Stats, PitchSpec, Statement, PhotoStrip, CtaBand |
| `settings` | Custom type, single | – | – |

Each audience rides its own Métro "line" colour: red (play), yellow (sponsor), green (pitches). Slices with a `line` field pick it up.

Models live in `customtypes/` and `src/slices/*/model.json`. Change them with the Prismic CLI and push:

```bash
npx prismic login
```

```bash
npx prismic push
```

`push` only adds and updates models. It never deletes remote ones unless you pass `--delete`.

## The homepage game

`src/slices/GameHero/` holds the game. `scene.ts` has the pitch and goal geometry and the scoring rules, `football.ts` the 3D panel layout of the O'Neill's ball (both with tests), and `Game.tsx` the interactive SVG. Scores are shared through `src/lib/score.ts`, so the Doors slice below the game can light up as visitors score. All the game's words (messages, scoreboard, rewards) are editable in Prismic.
