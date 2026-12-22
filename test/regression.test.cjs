const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
test('initial score, unique choices, continued streak, and wrong answer reset', () => {
  const buttons = [];
  const nodes = {
    'color-display': { style: {} },
    'options-container': {
      set innerHTML(_) { buttons.length = 0; },
      appendChild(button) { buttons.push(button); }
    },
    'score-display': { textContent: 'Score: 0' }
  };
  const document = {
    getElementById: id => nodes[id],
    createElement: () => ({ style: {}, addEventListener(_, fn) { this.click = fn; } })
  };
  const window = {};
  vm.runInNewContext(read('script.js'), { document, window, alert() {} });
  window.onload();
  assert.equal(nodes['score-display'].textContent, 'Score: 0');
  for (let streak = 1; streak <= 2; streak++) {
    assert.equal(buttons.length, 3);
    assert.equal(new Set(buttons.map(b => b.textContent)).size, 3);
    const target = nodes['color-display'].style.backgroundColor;
    const correct = buttons.find(b => b.textContent === target);
    assert.ok(correct);
    assert.ok(buttons.every(b => b.style.backgroundColor === undefined));
    correct.click();
    assert.equal(nodes['score-display'].textContent, 'Score: ' + streak);
  }
  buttons.find(b => b.textContent !== nodes['color-display'].style.backgroundColor).click();
  assert.equal(nodes['score-display'].textContent, 'Score: 0');
});
