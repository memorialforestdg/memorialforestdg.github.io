import { defineConfig, envField } from 'astro/config'
// import AstroPWA from '@vite-pwa/astro'
import compress from '@playform/compress'
import compressor from 'astro-compressor'
import 'dotenv/config'
import icon from 'astro-icon'
import purgecss from 'astro-purgecss'
import relativeLinks from 'astro-relative-links'
import absolute404 from './src/integrations/absolute404'
import purgeOpts from './purgecss.config.mjs'
import sitemap from '@astrojs/sitemap'
// import webmanifest from './src/js/webmanifest'
import robotsTxt from 'astro-robots-txt'
import {isHiddenPage} from './src/js/hiddenPages.mjs'

// import { getCurrentNonce } from './src/js/getCurrentNonce'
// import prebuild from "./src/integrations/prebuild"; //prebuild()

// Lookup the current env definition for the site url
const siteUrl = process.env.CURRENT_DOMAIN

export default defineConfig({
  build: {
    compressHTML: true,
    inlineStylesheets: 'auto'
  },
  experimental: {
    env: {
      // Env to identify server build for GH actions - eg 'public canonical' (https://memorialforestdg.github.io) and 'mirror' (https://memorialforestdg.co.uk)
      schema: {
        CURRENT_DOMAIN: envField.string({
          access: 'public',
          context: 'server',
          optional: true
        }),
        PUBLIC_CANONICAL: envField.string({
          access: 'public',
          context: 'server',
          optional: true
        }),
        PUBLIC_MIRROR: envField.string({
          access: 'public',
          context: 'server',
          optional: true
        })
      }
    }
  },

  integrations: [
    icon(),
    relativeLinks(),
    absolute404(), // must follow relativeLinks()
    sitemap({
      filter: (page) => !isHiddenPage(new URL(page).pathname)
    }),
    // Hidden pages ask not to be indexed with a meta tag, which search engines can only see if they can read the page
    robotsTxt({policy: [{userAgent: '*', allow: '/'}]}),
    // AstroPWA({
    //   devOptions: {
    //     enabled: true,
    //     navigateFallbackAllowlist: [/^\//]
    //   },
    //   immediate: true,
    //   manifest: webmanifest,
    //   registerType: 'autoUpdate',
    //   workbox: { navigateFallback: '/404' }
    // }),
    purgecss(purgeOpts),
    // Using @playform/compress for general compression (images html etc.), but using purgecss first for CSS purge & minification.
    compress({
      CSS: true,
      HTML: false, // Provided by astro > 2.5
      Image: false, // very slow process
      JavaScript: false, // Breaks leafletjs pages.
      SVG: true
    }), // brotli as gh-pages supports gzip https://github.com/orgs/community/discussions/21655
    compressor({ gzip: false, brotli: true })
  ],
  output: 'static',
  // Though recommended, you may not need this if you do not use plugins like sitemap and robots. GH Pages will autopopulate this based on the env repo settings.
  site: siteUrl,
  vite: {
    logLevel: 'info',
    define: {
      __DATE__: `'${new Date().toISOString()}'`
    },
    server: {
      fs: {
        // Allow serving files from hoisted root node_modules
        allow: ['../..']
      }
    }
  }
})
