import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTask, loadTasks, selectTasks, STORAGE_KEY, validDate } from '../src/lib/tasks.js';

const task = (values = {}) => ({ id: 'one', title: 'Test görevi', description: 'Notlar', dueDate: '2026-12-08', priority: 'high', status: 'planned', ...values });
const storage = (value) => ({ getItem: (key) => key === STORAGE_KEY ? value : null });

test('CRUD lifecycle keeps stable IDs and persists the updated result', () => {
  const created = createTask(task({ title: '  Yeni görev  ' }), 'new');
  assert.equal(created.title, 'Yeni görev');
  const updated = createTask({ ...created, status: 'done', title: 'Güncellenmiş görev' }, created.id);
  const reloaded = loadTasks(storage(JSON.stringify([updated])));
  assert.deepEqual(reloaded.tasks, [updated]);
  const deleted = reloaded.tasks.filter((item) => item.id !== 'new');
  assert.deepEqual(loadTasks(storage(JSON.stringify(deleted))).tasks, []);
});

test('an intentionally empty saved board is not replaced by demo tasks', () => {
  assert.deepEqual(loadTasks(storage('[]')).tasks, []);
  assert.equal(loadTasks(storage(null)).tasks.length, 5);
});

test('invalid or inaccessible saved data is reported instead of silently replaced', () => {
  for (const raw of ['{broken', '{}', JSON.stringify([task({ status: 'unknown' })]), JSON.stringify([task(), task()])]) {
    const loaded = loadTasks(storage(raw));
    assert.ok(loaded.error);
    assert.deepEqual(loaded.tasks, []);
  }
  assert.ok(loadTasks({ getItem() { throw new Error('Blocked'); } }).error);
});

test('search and priority combine with today and completion filters', () => {
  const tasks = [task({ title: 'İletişim planı' }), task({ id: 'two', title: 'İletişim notu', status: 'done' }), task({ id: 'three', priority: 'low' })];
  assert.deepEqual(selectTasks(tasks, { scope: 'today', query: 'iletişim', priority: 'high', today: '2026-12-08' }).map((item) => item.id), ['one']);
  assert.deepEqual(selectTasks(tasks, { scope: 'done' }).map((item) => item.id), ['two']);
  assert.equal(selectTasks(tasks, { query: 'hiçbir sonuç' }).length, 0);
});

test('task validation rejects whitespace titles and impossible dates', () => {
  assert.throws(() => createTask(task({ title: '   ' }), 'new'));
  assert.throws(() => createTask(task({ title: 'x'.repeat(101) }), 'new'));
  assert.throws(() => createTask(task({ dueDate: '2026-02-30' }), 'new'));
  assert.equal(validDate('2024-02-29'), true);
  assert.equal(validDate('2025-02-29'), false);
  assert.equal(validDate(''), true);
});
