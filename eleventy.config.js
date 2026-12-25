import { readFileSync, readdirSync } from 'node:fs';
import shapes from './shapes.js';

const load = name => JSON.parse(readFileSync(`content/${name}.json`, 'utf8'));

export default function (config) {
  // Everything in content/*.json is available in templates under its file name.
  for (const file of readdirSync('content').filter(f => f.endsWith('.json'))) {
    const name = file.replace('.json', '');
    config.addGlobalData(name, () => load(name));
  }
  shapes(config);
  config.addWatchTarget('content');
  config.addPassthroughCopy({ 'site/assets': 'assets' });
  config.addPassthroughCopy({ 'content/pupmonials.json': 'assets/pupmonials.json' });
  if (process.env.PREVIEW) config.ignores.add('site/upload.njk'); // it can only save from the real site
  if (!process.env.PREVIEW) config.addPassthroughCopy({ 'site/.htaccess': '.htaccess', 'site/robots.txt': 'robots.txt' });
  config.addGlobalData('year', () => new Date().getFullYear());

  // A preview build uses relative links to index.html files, so it works in any folder.
  if (process.env.PREVIEW) {
    config.addTransform('relative-links', function (html) {
      if (!this.page.outputPath?.endsWith('.html')) return html;
      const root = '../'.repeat(this.page.url.split('/').length - 2) || './';
      if (this.page.url === '/') {
        html = html.replace('</title>', '</title>\n<meta name="claude:search" content="Preview of the new Tracks 4 Treats website, a mobile dog gym in Austin. Visitors can read how a visit works, compare prices and plans, take a fitness quiz, and request a run. Cream, chocolate brown, mustard and coral with flowing waves and photos of dogs on treadmills.">');
      }
      // Previews cannot show other sites inside a page.
      html = html.replace(/<iframe class="map round".*?<\/iframe>/s, '<div class="map round center"><p>Your Google map appears here on the live site.</p></div>');
      return html.replace(/(href|src|poster|action|data-form-url)="\/(?!\/)([^"#?]*)/g, (_, attr, path) =>
        `${attr}="${root}${path === '' || path.endsWith('/') ? `${path}index.html` : path}`);
    });
  }

  return {
    dir: { input: 'site', includes: '_includes', output: process.env.PREVIEW ? 'preview' : 'dist' },
    htmlTemplateEngine: 'njk',
  };
}
