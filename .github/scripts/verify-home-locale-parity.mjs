import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const root = new URL('../../', import.meta.url);
const read = file => fs.readFileSync(new URL(file, root), 'utf8');
const ids = source => [...source.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(m => m[1]);
const dates = source => [...source.matchAll(/data-date="([^"]+)"/g)].map(m => m[1]);
const original = read('index.html');
for (const locale of ['en', 'ja']) {
  const source = read(`${locale}/index.html`);
  assert.match(source, new RegExp(`<html\\b[^>]*\\slang="${locale}"`));
  // The Chinese editions also mount the local hearing video and an archived
  // notice. The latest grid is positioned earlier in English and Japanese.
  const shared = ids(original).filter(id => !['court-hearing-home-20270108', 'previous-hearing-notice', 'home-latest-25-20261118'].includes(id));
  for (const home of [source, original]) {
    assert.equal(ids(home).filter(id => id === 'home-latest-25-20261118').length, 1);
    assert.ok(ids(home).indexOf('home-latest-25-20261118') < ids(home).indexOf('home-film'));
  }
  assert.deepEqual(ids(source).filter(id => id !== 'home-latest-25-20261118'), shared, `${locale}: a homepage section was omitted or reordered`);
  assert.deepEqual(dates(source), dates(original), `${locale}: news publication dates drifted`);
  assert.equal((source.match(/<main\b/g) || []).length, 1);
  assert.equal((source.match(/<h1\b/g) || []).length, 1);
  assert.match(source, new RegExp(`<option[^>]*selected[^>]*value="/child-advocacy-site/${locale}/"`));
  assert.match(source, /data-cpa-four-language-toolbar-script/);
  assert.ok(!source.includes('home-static-locale-20261012'), 'Chinese converter must not overwrite a translated homepage');
  assert.ok(source.indexOf('window.__cpaStaticHomeReady=true') < source.indexOf('src="/child-advocacy-site/assets/legal-notice.js'), 'Optional scripts must not block homepage readiness');
  for (const m of source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (!/\bsrc\s*=|application\//i.test(m[1])) new vm.Script(m[2]);
  }
  for (const m of source.matchAll(/\b(?:href|src)="(\/child-advocacy-site\/[^"?#]*)(?:[?#][^"]*)?"/g)) {
    let path = m[1].slice('/child-advocacy-site/'.length);
    if (!path || path.endsWith('/')) path += 'index.html';
    assert.ok(fs.existsSync(new URL(path, root)), `${locale}: missing local resource ${path}`);
  }
}
console.log('English and Japanese homepages preserve all current sections, dates, resources, and executable scripts.');

// Parse every homepage script, including data loaders omitted by the old fixed list.
const checked = new Set();
for (const home of ['index.html', 'en/index.html', 'ja/index.html']) {
  for (const match of read(home).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/application\//i.test(match[1])) continue;
    const src = match[1].match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    if (!src) { new vm.Script(match[2], {filename: home}); continue; }
    const url = new URL(src[1], 'https://homepage.local/child-advocacy-site/' + home);
    if (url.hostname !== 'homepage.local') continue;
    assert.ok(url.pathname.startsWith('/child-advocacy-site/'), 'Homepage script must resolve within the site');
    const file = url.pathname.slice('/child-advocacy-site/'.length);
    if (!checked.has(file)) { new vm.Script(read(file), {filename: file}); checked.add(file); }
  }
}
console.log(`Parsed ${checked.size} local homepage scripts, including the pinned daily brief loader.`);
