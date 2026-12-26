'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const renderer = path.join(__dirname, '..', 'src', 'renderer');
const markup = ['app.js', 'index.html'].map((name) => fs.readFileSync(path.join(renderer, name), 'utf8')).join('\n');

test('every menu is the shared drop-down', () => {
  const selects = markup.match(/<select\b[^>]*>/g) || [];
  assert.ok(selects.length > 20);
  assert.deepEqual(selects.filter((tag) => !/ class="select[ "]/.test(tag)), []);
  assert.doesNotMatch(markup, /type="radio"/);
});

test('every tick menu option names the setting it changes', () => {
  const menus = markup.split('tickDropdown({').slice(2); // the first match is the helper itself
  assert.equal(menus.length, 2);
  for (const menu of menus) assert.match(menu.slice(0, 700), /attributes: `data-(tool="checksum" data-algorithm|studio-output="ratio" data-ratio)=/);
});
