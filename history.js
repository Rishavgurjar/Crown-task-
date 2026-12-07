const { handler } = require("./_lib");
exports.handler = handler(async (_e,u,db)=>{
  const q=await db.query("SELECT 'Task submission' AS description,status,0::numeric AS amount,created_at FROM submissions WHERE user_id=$1 UNION ALL SELECT 'Withdrawal request',status,amount,created_at FROM withdrawals WHERE user_id=$1 ORDER BY created_at DESC LIMIT 100",[u.id]);
  return {items:q.rows};
});