const { handler } = require("./_lib");
exports.handler = handler(async (_e, u, db) => {
  const q = await db.query("SELECT p.referral_code, COALESCE((SELECT SUM(amount) FROM ledger l WHERE l.user_id=p.user_id AND l.status='approved'),0) AS balance, (SELECT COUNT(*) FROM submissions s WHERE s.user_id=p.user_id AND s.status='approved') AS completed_count FROM profiles p WHERE p.user_id=$1", [u.id]);
  if (!q.rowCount) throw Object.assign(new Error("Profile not found. Ask the administrator to initialize your account."), {statusCode:404});
  return q.rows[0];
});