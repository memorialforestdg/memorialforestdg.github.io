import fs from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'

// GitHub Pages serves dist/404.html at whatever path was requested, so the
// `./` URLs that astro-relative-links writes resolve against that path
// (e.g. /styleguide/missing -> /styleguide/_astro/...) and break the CSS, JS,
// images and nav links. Turn them back into root-relative `/` URLs.
const ATTR = /(\s(?:href|src|srcset|poster|component-url|renderer-url)=["']?)\.\//g
const SRCSET_ITEM = /(,\s*)\.\/(?=[^"']*["'])/g
const CSS_URL = /(url\(\s*["']?)\.\//g

const rewrite: AstroIntegration = {
  name: 'absolute-404-links',
  hooks: {
    'astro:build:done': async ({ dir, logger }) => {
      const file = fileURLToPath(new URL('404.html', dir))
      const html = await fs.readFile(file, 'utf8').catch(() => null)
      if (html === null) return
      const fixed = html
        .replace(ATTR, '$1/')
        .replace(SRCSET_ITEM, '$1/')
        .replace(CSS_URL, '$1/')
      await fs.writeFile(file, fixed, 'utf8')
      logger.info('404.html links made root-relative')
    }
  }
}

// astro-relative-links adds its own build:done hook to the end of the
// integration list during config:setup. Registering the same way, from a
// position after relativeLinks(), makes this hook run after its rewrite.
export default function absolute404(): AstroIntegration {
  return {
    name: 'absolute-404-links-setup',
    hooks: {
      'astro:config:setup': ({ updateConfig }) => {
        updateConfig({ integrations: [rewrite] })
      }
    }
  }
}
