import { defineConfig, type Plugin } from 'vite';
import { renderPage } from './src/render';
import { seo, profile } from './src/content';

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Absolute site URL for OG tags: content.ts → Vercel's production URL → relative. */
function siteUrl() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return (seo.siteUrl || (vercel ? `https://${vercel}` : '')).replace(/\/$/, '');
}

/** Pre-renders every section from src/content.ts straight into index.html. */
function prerender(): Plugin {
  return {
    name: 'kc-prerender',
    transformIndexHtml(html) {
      return html
        .replace('<!--app-->', renderPage())
        .replace(/%SEO_TITLE%/g, attr(seo.title))
        .replace(/%SEO_DESC%/g, attr(seo.description))
        .replace(/%SEO_NAME%/g, attr(profile.name))
        .replace(/%SEO_URL%/g, siteUrl());
    },
  };
}

export default defineConfig({
  plugins: [prerender()],
  build: {
    target: 'es2020',
    // three.js is lazy-loaded after first paint, so its chunk size doesn't block render.
    chunkSizeWarningLimit: 700,
  },
});
