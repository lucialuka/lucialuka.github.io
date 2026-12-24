import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NAV_ITEMS,
  PROFILE,
  PROJECTS,
  PUBLICATIONS,
  WRITINGS,
  computeWordProgress,
  filterWritings,
  getHrefForPage,
  getNavOrder,
  getNextTheme,
  resolveInitialTheme,
  resolveRouteFromPath,
} from './content';

test('navigation follows exact user-specified order starting with home, projects, writings, research', () => {
  assert.deepEqual(getNavOrder(), ['home', 'projects', 'writings', 'research', 'connect']);
  assert.equal(NAV_ITEMS[0].href, '/');
  assert.equal(NAV_ITEMS[1].href, '/projects/');
  assert.equal(NAV_ITEMS[2].href, '/writings/');
  assert.equal(NAV_ITEMS[3].href, '/research/');
  assert.equal(NAV_ITEMS[4].href, '/connect/');
});

test('theme defaults to pure-black dark mode and toggles cleanly to pale-beige light mode', () => {
  assert.equal(resolveInitialTheme(null), 'dark');
  assert.equal(resolveInitialTheme(undefined), 'dark');
  assert.equal(resolveInitialTheme('invalid'), 'dark');
  assert.equal(resolveInitialTheme('light'), 'light');
  assert.equal(resolveInitialTheme('dark'), 'dark');
  assert.equal(getNextTheme('dark'), 'light');
  assert.equal(getNextTheme('light'), 'dark');
});

test('projects list contains DroneLab, OpenAssembler, and LosHarness with no Automation UI or OpenAssembler summary links', () => {
  assert.deepEqual(
    PROJECTS.map((p) => p.id),
    ['dronelab', 'openassembler', 'losharness'],
  );

  const allHrefs = PROJECTS.flatMap((p) => p.links.map((l) => l.href));
  assert.ok(allHrefs.includes('https://dronelab-web.lucaf.me'));
  assert.ok(allHrefs.includes('https://openassembler.lucaf.me'));
  assert.ok(allHrefs.includes('https://github.com/lucialuka/DroneLab'));
  assert.ok(allHrefs.includes('https://github.com/lucialuka/OpenAssembler'));
  assert.ok(allHrefs.includes('https://github.com/lucialuka/LosHarness'));
  assert.ok(allHrefs.includes('https://arxiv.org/abs/2612.18701'));

  for (const href of allHrefs) {
    assert.ok(!href.includes('openassembler.html'), `Legacy summary page link found: ${href}`);
    assert.ok(!href.includes('UI-Automation'), `Removed UI-Automation link found: ${href}`);
  }
});

test('purpose quote matches exact user wording', () => {
  assert.equal(
    PROFILE.purposeQuote,
    'To build Machine Learning, hardware and mechatronics system for the people, benefit the people and controllable by the people.',
  );
});

test('writings split cleanly into 4 technical posts and 4 essays', () => {
  const technical = filterWritings(WRITINGS, 'technical');
  const essays = filterWritings(WRITINGS, 'essays');
  assert.equal(technical.length, 4);
  assert.equal(essays.length, 4);
  assert.equal(filterWritings(WRITINGS, 'all').length, 8);
});

test('publications include arXiv and NeurIPS entries from resume and sources', () => {
  assert.ok(PUBLICATIONS.length >= 5);
  assert.ok(PUBLICATIONS.some((pub) => pub.venue.includes('2612.18701')));
  assert.ok(PUBLICATIONS.some((pub) => pub.venue.includes('2609.01952')));
  assert.ok(PUBLICATIONS.some((pub) => pub.venue.includes('NeurIPS')));
});

test('computeWordProgress clamps smoothly between baseline opacity and full illumination', () => {
  assert.equal(computeWordProgress(0, 0, 10), 0.22);
  assert.equal(computeWordProgress(1, 9, 10), 1);
  const early = computeWordProgress(0.4, 1, 10);
  const late = computeWordProgress(0.4, 8, 10);
  assert.ok(early > late, 'Earlier words should illuminate ahead of later words');
});

test('resolveRouteFromPath maps top-level routes for smooth SPA transitions and leaves static articles untouched', () => {
  assert.equal(resolveRouteFromPath('/')?.page, 'home');
  assert.equal(resolveRouteFromPath('/projects/')?.page, 'projects');
  assert.equal(resolveRouteFromPath('/projects')?.page, 'projects');
  assert.equal(resolveRouteFromPath('/writings/')?.page, 'writings');
  assert.equal(resolveRouteFromPath('/blog/technical/')?.filter, 'technical');
  assert.equal(resolveRouteFromPath('/blog/insights/')?.filter, 'essays');
  assert.equal(resolveRouteFromPath('/research/')?.page, 'research');
  assert.equal(resolveRouteFromPath('/connect/')?.page, 'connect');
  assert.equal(resolveRouteFromPath('/blog/technical/sm80-reverse-engineering.html'), null);
  assert.equal(resolveRouteFromPath('/unknown-route'), null);
  assert.equal(getHrefForPage('projects'), '/projects/');
  assert.equal(getHrefForPage('home'), '/');
});
