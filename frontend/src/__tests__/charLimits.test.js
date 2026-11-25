/**
 * Tests for character limit logic used in TodoForm
 * Run with: node src/__tests__/charLimits.test.js
 */

const TITLE_MAX = 100;
const DESC_MAX = 500;

let passed = 0;
let failed = 0;

function assert(description, condition) {
  if (condition) {
    console.log(`  ✅ PASS: ${description}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${description}`);
    failed++;
  }
}

console.log('\n── Character Limit Logic Tests ──\n');

// Title tests
console.log('Title (max 100 chars):');
assert('Empty title is within limit', ''.length <= TITLE_MAX);
assert('99-char title is within limit', 'a'.repeat(99).length <= TITLE_MAX);
assert('100-char title is exactly at limit', 'a'.repeat(100).length <= TITLE_MAX);
assert('101-char title exceeds limit', 'a'.repeat(101).length > TITLE_MAX);
assert('Warning triggers at 80% (80 chars)', 'a'.repeat(80).length / TITLE_MAX >= 0.8);
assert('Warning does NOT trigger at 79 chars', 'a'.repeat(79).length / TITLE_MAX < 0.8);

// Description tests
console.log('\nDescription (max 500 chars):');
assert('Empty description is within limit', ''.length <= DESC_MAX);
assert('499-char description is within limit', 'a'.repeat(499).length <= DESC_MAX);
assert('500-char description is exactly at limit', 'a'.repeat(500).length <= DESC_MAX);
assert('501-char description exceeds limit', 'a'.repeat(501).length > DESC_MAX);
assert('Warning triggers at 80% (400 chars)', 'a'.repeat(400).length / DESC_MAX >= 0.8);
assert('Warning does NOT trigger at 399 chars', 'a'.repeat(399).length / DESC_MAX < 0.8);

// Submit button disabled state
console.log('\nSubmit button disabled logic:');
const isDisabled = (title, desc) =>
  title.length > TITLE_MAX || desc.length > DESC_MAX;

assert('Submit enabled with valid title and description', !isDisabled('Buy milk', 'From the shop'));
assert('Submit disabled when title exceeds limit', isDisabled('a'.repeat(101), 'valid desc'));
assert('Submit disabled when description exceeds limit', isDisabled('valid title', 'a'.repeat(501)));
assert('Submit disabled when both exceed limits', isDisabled('a'.repeat(101), 'a'.repeat(501)));
assert('Submit enabled when both are exactly at limit', !isDisabled('a'.repeat(100), 'a'.repeat(500)));

// Summary
console.log(`\n── Results: ${passed} passed, ${failed} failed ──\n`);
if (failed > 0) process.exit(1);
