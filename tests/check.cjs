// node tests/check.cjs <path to Mathdown's lib/latex-suite.js>
// Loads the shared rules into an engine and replays tests/cases.json.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
assert.ok(process.argv[2], 'Usage: node tests/check.cjs <path to latex-suite.js>');
const scope = {};
vm.runInNewContext(fs.readFileSync(process.argv[2], 'utf8'), scope);
const engine = scope.LatexSuite;
const rules = {latex: read('rules/latex.snippets'), typst: read('rules/typst.snippets')};
const cases = JSON.parse(read('tests/cases.json'));
const start = {latex: '$', typst: '\x60typst: '};

engine.configure(rules.latex, rules.typst);
for (const type of ['latex', 'typst']) {
    const {items, skipped} = engine.compile(rules[type]);
    assert.equal(skipped.length, 0, type + ' skips rules at lines ' + skipped);
    for (const [typed, expected] of cases[type]) {
        let text = start[type];
        for (const key of typed) {
            const edit = engine.match(text, key === '\t' ? '' : key, '');
            if (edit) text = text.slice(0, text.length - edit.remove) + edit.text;
            else if (key !== '\t') text += key;
        }
        assert.equal(text.slice(start[type].length), expected, type + ' ' + JSON.stringify(typed));
    }
    console.log(type + ': ' + items.length + ' rules, ' + cases[type].length + ' cases passed');
}
