const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

function membership(book, arrive) {
  const arrived = arrive === '已到诊' || arrive === '已到院';
  if (arrived) return '复诊管理';
  if (book === '已预约') return '预约记录';
  return '话单列表';
}

test('three menu state membership is mutually exclusive', () => {
  assert.equal(membership('未预约', '未到诊'), '话单列表');
  assert.equal(membership('', ''), '话单列表');
  assert.equal(membership('已预约', '未到诊'), '预约记录');
  assert.equal(membership('已预约', '已到诊'), '复诊管理');
  assert.equal(membership('未预约', '已到诊'), '复诊管理');
  assert.equal(membership('已预约', '已到院'), '复诊管理');
});

test('backend and frontend contain the new menu rules', () => {
  const query = fs.readFileSync('backend/src/modules/clues-query/routes.js', 'utf8');
  const visits = fs.readFileSync('backend/src/modules/visits/routes.js', 'utf8');
  const ui = fs.readFileSync('index.html', 'utf8');

  assert.match(query, /COALESCE\(book, ''\) <> '已预约'/);
  assert.match(query, /COALESCE\(arrive, ''\) NOT IN \('已到诊', '已到院'\)/);
  assert.match(query, /book = '已预约' AND COALESCE\(arrive, ''\) NOT IN \('已到诊', '已到院'\)/);
  assert.match(visits, /COALESCE\(arrive, ''\) IN \('已到诊', '已到院'\)/);
  assert.match(ui, /if\(this\.tab === 9\)/);
  assert.match(ui, /await this\.getRevisitList\(\)/);
});
