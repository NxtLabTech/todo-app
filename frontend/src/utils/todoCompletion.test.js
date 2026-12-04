import assert from 'node:assert/strict';
import test from 'node:test';
import { toggleTodoCompletion } from './todoCompletion.js';

test('toggling a completed todo calls back with its ID and false', () => {
  let toggleArgs;
  const onToggle = (...args) => {
    toggleArgs = args;
  };

  toggleTodoCompletion({ id: 42, is_completed: true }, onToggle);

  assert.deepEqual(toggleArgs, [42, false]);
});

test('toggling a pending todo calls back with its ID and true', () => {
  let toggleArgs;
  const onToggle = (...args) => {
    toggleArgs = args;
  };

  toggleTodoCompletion({ id: 42, is_completed: false }, onToggle);

  assert.deepEqual(toggleArgs, [42, true]);
});
