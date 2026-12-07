const { handler } = require("./_lib");
exports.handler = handler(async (_e, _u, db) => {
  const q = await db.query("SELECT id, title, description, reward, 'Available' AS status FROM tasks WHERE active=true ORDER BY created_at DESC LIMIT 100");
  return { tasks: q.rows };
});