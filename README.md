# The Dispersed Memorial Forest

## A Community Covid Memorial for Dumfries & Galloway

'Remembering Together Dumfries & Galloway — The Dispersed Memorial Forest',
a ScotGov-funded initiative in Dumfries & Galloway, Scotland, by
commissioned artists t s Beall and Katie Anderson.

This repo contains the project's primary website or mirror.

For more information about the project, please visit the website:
<https://memorialforestdg.co.uk/> | <https://memorialforestdg.github.io>

Please note that public access to this archive does not imply an open-source license
or a waiver of copyright protections. For full details, please see our [USAGE LICENSE](https://github.com/memorialforestdg/.github/blob/main/LICENCE.md)

Copyright © 2024 Remembering Together Dumfries & Galloway, Dr. t s Beall, Katie Anderson.

All Rights Reserved

## Setup and Cloning

To clone the repository with submodules:

```bash
git clone --recurse-submodules https://github.com/rememberingtogetherdg/rememberingtogetherdg.github.io
```

Then cd into the `rememberingtogetherdg.github.io` folder and update the submodules:

```bash
git submodule update --remote
```

And finally from the project root we will run a clean install.

```bash
npm ci
```

Note that this only works when the `package-lock.json` is in place.
If for whatever reason you have had to remove `package-lock.json`,
use `npm install` instead.

### Remotes

Run `git remote -v` to see the remotes.

The correct response should be:

```bash
origin  https://github.com/memorialforestdg/memorialforestdg.github.io (fetch)
origin  https://github.com/memorialforestdg/memorialforestdg.mirror (push)
origin  https://github.com/memorialforestdg/memorialforestdg.github.io (push)
```

If you do not see these values, then you will need to set these remotes up manually.

### .env

Once the project has been created locally, create a `.env` file to hold the following:

```bash
# ./.env
# Default domain for local builds
CURRENT_DOMAIN = 'https://memorialforestdg.co.uk'

## These are also set in .github/workflows/astro.yml
PUBLIC_CANONICAL = 'https://memorialforestdg.github.io'
PUBLIC_MIRROR = 'https://memorialforestdg.co.uk'
```

These values are used at build time to create flags in our html indicating
if the site being built is the canonical, or mirror.

### Solus-CSS

If making customisations to Solus-CSS `cd` to the
`deps/solus-tachyons-sass` directory and run:

```bash
npm install
```

All changes to this project should be tracked on the "RT" branch.

```bash
git checkout RT
```

To build the SASS files, run:

```bash
npm run build # build the css
npm run dev   # watch for changes
```

### Map Boundary

`public/boundary.json` is the outline of Dumfries and Galloway drawn on the maps, from
[OpenStreetMap relation 1877232](https://www.openstreetmap.org/relation/1877232)
(© OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright)).
It's saved here because OpenStreetMap's search service refuses requests made while the site is being built.

## Astro Commands

All commands are run from the root of the project from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run check`           | Check the built site for accessibility, links and errors |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## Commits, Deploys & Mirrors

- Any commits and pushes to the `main` branch will trigger GitHub actions,
  which build and deploy the site's GitHub Pages.
- This repo has two upstream remotes: `rememberingtogetherdg.github.io` and `rememberingtogetherdg.mirror`.
- Always work directly with `rememberingtogetherdg.github.io`. eg pull and push to it.

- Do NOT push to `rememberingtogetherdg.mirror` directly.
- Do NOT make edits on either repo using the GitHub interface,
  as otherwise they will be out of sync.

```bash
git pull # pulls from rememberingtogetherdg.github.io

git push # pushes to both rememberingtogetherdg.github.io AND rememberingtogetherdg.mirror
```

### Domains and the 2033 Redirect

<https://memorialforestdg.github.io> is the site's permanent address. Use it for anything that needs to last, such as
signs, QR codes, and listings on other sites.

We also own three domains, all registered and managed in the same Cloudflare account:

| Domain                        | Until 3 December 2033                 | Expires      |
| ----------------------------- | ------------------------------------- | ------------ |
| `memorialforestdg.co.uk`      | Shows the mirror site                 | 3 June 2034  |
| `rememberingtogetherdg.co.uk` | Redirects to `memorialforestdg.co.uk` | 3 June 2034  |
| `covidmemorialforest.co.uk`   | Redirects to `memorialforestdg.co.uk` | 30 July 2034 |

On 3 December 2033, six months before the first domains expire, all three start redirecting to the same page on
`memorialforestdg.github.io`. This is already set up and starts by itself. Each domain has a rule for it in Cloudflare,
under Rules > Redirect Rules, with the start date written as a Unix timestamp (`2017180800`).

- Keep the domains in Cloudflare, or the redirects will stop working.
- Keep the mirror up to date until the redirect starts. After that it is no longer needed.
- If the domains are renewed, the redirects keep working. If they are not, links to them will stop working,
  and someone else could register the names.
- Do NOT set a custom domain on the `memorialforestdg.github.io` repo, as GitHub would then redirect the permanent
  address to that domain.

### Site Checks

Each deployment runs `npm run check` on the built site, and stops if it finds a problem. It checks every page for
accessibility with [axe](https://github.com/dequelabs/axe-core), and for broken links and JavaScript errors.

To run it on your own machine:

```bash
npx playwright install chromium # only needed the first time
npm run build
npm run check
```

Automated checks find only some accessibility problems. They can't tell if alt text describes the photo, for example.

### Hidden Pages

The style guide and stories sections are online but hidden from search engines and the sitemap.
To make a section public, remove it from `src/js/hiddenPages.mjs`.

Pages whose file name starts with an underscore aren't published at all, such as `src/pages/stories/_covid-interviews.md`.
To publish one, remove the underscore.

### Multiple Artifacts Errors

If your build fails with 'multiple artefacts', see errors, see this discussion:
[https://github.com/orgs/community/discussions/111260](https://github.com/orgs/community/discussions/111260)
