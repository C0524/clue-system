const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('four lists show the unified menu totals', () => {
  const ui = fs.readFileSync('index.html', 'utf8');
  const summary = '总计：{{menuTotalCount}} 条  话单：{{menuPublicPoolCount}} 条  待到诊：{{menuPendingVisitCount}} 条  已到诊：{{menuArrivedVisitCount}} 条';
  assert.equal((ui.match(/总计：\{\{menuTotalCount\}\}/g) || []).length, 4);
  assert.ok(ui.includes(summary));
  assert.ok(ui.includes('menuPendingVisitCount'));
  assert.ok(ui.includes('menuArrivedVisitCount'));
});

test('menuCounts endpoint reports the four categories', () => {
  const route = fs.readFileSync('backend/src/modules/clues-query/routes.js', 'utf8');
  assert.match(route, /app\.get\('\/api\/menuCounts'/);
  assert.match(route, /publicPool/);
  assert.match(route, /pendingVisit/);
  assert.match(route, /arrivedVisit/);
  assert.match(route, /COALESCE\(arrive, ''\) NOT IN \('已到诊', '已到院'\)/);
  assert.match(route, /COALESCE\(arrive, ''\) IN \('已到诊', '已到院'\)/);
});
