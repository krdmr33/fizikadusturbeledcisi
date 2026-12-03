// Create an isolated, deploy-ready copy of the tracked website.
// Run from any directory: node build-cloudflare.mjs
import { execFileSync } from 'node:child_process';
import { mkdirSync, copyFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
const extensions = new Set(['.html', '.css', '.js', '.png', '.jpg', '.jpeg', '.webp', '.svg', '.ico', '.gif', '.woff', '.woff2', '.ttf', '.otf', '.mp4', '.webm', '.vtt', '.txt', '.xml', '.pdf']);
const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' })
  .split('\0')
  .filter(file => file && !file.split('/').some(part => part.startsWith('.') || ['node_modules', 'dist', 'src', 'scripts', 'tests', 'functions', 'workers'].includes(part)) && extensions.has(extname(file).toLowerCase()));
const redirects = [];
if (!files.includes('index.html') || !files.includes('404.html') || !files.includes('assistant.html')) {
  throw new Error('Missing required PhysAtlas pages');
}
if (files.length > 20000) throw new Error('Cloudflare Free asset count limit exceeded');
for (const file of files) {
  if (statSync(join(root, file)).size > 25 * 1024 * 1024) throw new Error('Cloudflare Free asset size limit exceeded: ' + file);
  if (file === 'index.html') {
    redirects.push('/ /index.html 200');
  } else if (file.endsWith('/index.html')) {
    const directory = '/' + file.slice(0, -'index.html'.length);
    redirects.push(directory + ' /' + file + ' 200');
    redirects.push(directory.slice(0, -1) + ' ' + directory + ' 308');
  }
}
if (redirects.length > 2000) throw new Error('Cloudflare static redirect limit exceeded');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
for (const file of files) {
  const output = join(dist, file);
  mkdirSync(dirname(output), { recursive: true });
  copyFileSync(join(root, file), output);
}
writeFileSync(join(dist, '_redirects'), redirects.join('\n') + '\n');
console.log('Prepared ' + files.length + ' original files and ' + redirects.length + ' directory rules in dist.');
