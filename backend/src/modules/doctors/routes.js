function registerDoctorRoutes(deps) {
  const app = deps.app;
  const query = deps.query;
  const execute = deps.execute;
  const addLog = deps.addLog;
  const authMiddleware = deps.authMiddleware;
  const adminOnly = deps.adminOnly;

  app.get('/api/doctors', async (req, res) => {
    try {
      const activeOnly = req.query && (req.query.activeOnly === '1' || req.query.activeOnly === 'true' || req.query.activeOnly === 'yes');
      let sql = 'SELECT name, dept, operator, status FROM doctors';
      if (activeOnly) {
        sql += " WHERE COALESCE(status, '合作中') NOT IN ('停止合作', '停用', '停运', '已停用', 'inactive', 'disabled')";
      }
      sql += ' ORDER BY name ASC';
      const rows = await query(sql);
      return res.json({ code: 200, data: rows });
    } catch (e) {
      console.error(e);
      return res.json({ code: 500, msg: '查询失败' });
    }
  });

  app.post('/api/addDoctor', authMiddleware, adminOnly, async (req, res) => {
    try {
      const body = req.body || {};
      const name = body.name;
      const dept = body.dept || '';
      const operator = body.operator || '';
      await execute("INSERT INTO doctors (name,dept,operator,status) VALUES (?,?,?,?)", [name, dept, operator, '合作中']);
      await addLog(req.user.username, `添加医生：${name}`);
      return res.json({ code: 200 });
    } catch (e) {
      console.error(e);
      return res.json({ code: 500, msg: '添加失败' });
    }
  });

  app.post('/api/updateDoctor', authMiddleware, adminOnly, async (req, res) => {
    try {
      const body = req.body || {};
      const name = body.name;
      const dept = body.dept || '';
      const operator = body.operator || '';
      const status = body.status || '合作中';
      if (!name) return res.json({ code: 400, msg: 'name 为空' });
      await execute('UPDATE doctors SET dept = ?, operator = ?, status = ? WHERE name = ?', [dept, operator, status, name]);
      await addLog(req.user.username, `更新医生：${name}`);
      return res.json({ code: 200 });
    } catch (e) {
      console.error('updateDoctor error', e);
      return res.json({ code: 500, msg: '更新失败' });
    }
  });

  app.post('/api/delDoctor', authMiddleware, adminOnly, async (req, res) => {
    try {
      const body = req.body || {};
      const name = body.name;
      await execute("UPDATE doctors SET status = '停止合作' WHERE name = ?", [name]);
      await addLog(req.user.username, `停用医生：${name}`);
      return res.json({ code: 200 });
    } catch (e) {
      console.error(e);
      return res.json({ code: 500, msg: '删除失败' });
    }
  });

  app.post('/api/restoreDoctor', authMiddleware, adminOnly, async (req, res) => {
    try {
      const body = req.body || {};
      const name = body.name;
      if (!name) return res.json({ code: 400, msg: '医生姓名为空' });
      await execute("UPDATE doctors SET status = '合作中' WHERE name = ?", [name]);
      await addLog(req.user.username, `恢复医生：${name}`);
      return res.json({ code: 200 });
    } catch (e) {
      console.error(e);
      return res.json({ code: 500, msg: '恢复失败' });
    }
  });
}

module.exports = {
  registerDoctorRoutes,
};
