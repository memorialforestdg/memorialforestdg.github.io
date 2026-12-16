/**
 * Checks the built site in ./dist. Run `npm run build` first, then `npm run check`.
 *
 * Opens every page at desktop and mobile sizes and reports:
 *  - accessibility problems, using axe (https://github.com/dequelabs/axe-core), with the menu closed and open
 *  - links and images that don't exist
 *  - JavaScript errors and security policy errors
 *  - pages that scroll sideways
 *
 * Other websites (map tiles, videos) are not loaded, so the result doesn't depend on them.
 */
import {createServer} from 'node:http'
import {existsSync, globSync, readFileSync, statSync} from 'node:fs'
import path from 'node:path'
import {AxeBuilder} from '@axe-core/playwright'
import {chromium} from 'playwright'

const dist = path.resolve('dist')
const viewports = {
  desktop: {width: 1280, height: 900},
  mobile: {width: 375, height: 800}
}
const types = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml'
}

if (!existsSync(path.join(dist, 'index.html'))) {
  console.error('There is no built site in ./dist. Run `npm run build` first.')
  process.exit(1)
}

/** Finds the file for a url path, or undefined if there isn't one. */
const findFile = (pathname) => {
  const file = path.join(dist, decodeURIComponent(pathname))
  if (!existsSync(file)) return undefined
  if (!statSync(file).isDirectory()) return file
  const index = path.join(file, 'index.html')
  return existsSync(index) ? index : undefined
}

const server = createServer((request, response) => {
  const file = findFile(new URL(request.url, 'http://localhost').pathname)
  response.writeHead(file ? 200 : 404, {
    'content-type': types[path.extname(file ?? '.html')] ?? 'application/octet-stream'
  })
  response.end(file ? readFileSync(file) : 'Not found')
})
await new Promise((resolve) => server.listen(0, resolve))
const origin = `http://localhost:${server.address().port}`

const pages = globSync('**/*.html', {cwd: dist})
  .map((file) => `/${file.split(path.sep).join('/').replace(/index\.html$/, '')}`)
  .filter((page) => !page.startsWith('/styleguide'))
  .sort()

// Each problem is listed once, with the pages it's on
const problems = new Map()
const report = (problem, page) => {
  problems.set(problem, (problems.get(problem) ?? new Set()).add(page))
}

const runAxe = async (tab, page) => {
  const {violations} = await new AxeBuilder({page: tab})
    // The contents of embedded videos aren't ours to fix
    .exclude('iframe')
    .analyze()
  for (const {id, help, nodes} of violations) {
    for (const {target} of nodes) {
      report(`Accessibility: ${help} (${id})\n    ${target.join(' ')}`, page)
    }
  }
}

const browser = await chromium.launch()
for (const [name, viewport] of Object.entries(viewports)) {
  const context = await browser.newContext({viewport, reducedMotion: 'reduce'})
  await context.route(
    (url) => url.origin !== origin,
    (route) => route.abort()
  )

  for (const pathname of pages) {
    const page = `${pathname} (${name})`
    const tab = await context.newPage()
    tab.on('pageerror', ({message}) => report(`JavaScript: ${message}`, page))
    tab.on('console', (message) => {
      if (/content security policy/i.test(message.text())) {
        report(`Security policy: ${message.text()}`, page)
      }
    })
    tab.on('response', (response) => {
      if (response.status() === 404) {
        report(`Missing: ${new URL(response.url()).pathname}`, page)
      }
    })
    await tab.goto(origin + pathname)

    const links = await tab.$$eval('a[href]', (anchors) =>
      anchors.map((anchor) => anchor.href)
    )
    for (const link of new Set(links)) {
      const url = new URL(link)
      if (url.origin === origin && !findFile(url.pathname)) {
        report(`Broken link: ${url.pathname}`, page)
      }
    }

    const overflow = await tab.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    )
    if (overflow) report('Layout: the page scrolls sideways', page)

    await runAxe(tab, page)

    const menu = tab.locator('button.nav__toggle')
    if (await menu.isVisible()) {
      await menu.click()
      await tab.locator('#navigation-menu a').first().waitFor()
      // Wait for the menu to finish opening
      await tab.waitForFunction(() =>
        document.querySelector('#navigation-menu')?.contains(document.activeElement)
      )
      await runAxe(tab, `${page}, menu open`)
    }
    await tab.close()
  }
  await context.close()
}
await browser.close()
server.close()

for (const [problem, where] of problems) {
  const [first, ...rest] = where
  console.error(`✗ ${problem}\n    on ${first}${rest.length ? ` and ${rest.length} more` : ''}\n`)
}
console.log(`Checked ${pages.length} pages: ${problems.size || 'no'} problem${problems.size === 1 ? '' : 's'} found.`)
process.exitCode = problems.size ? 1 : 0
