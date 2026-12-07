const { handler, body } = require("./_lib");
exports.handler = handler(async (e, u, db) => {
  if (e.httpMethod !== "POST") throw Object.assign(new Error("Method not allowed."), {statusCode:405});
  const b=body(e), taskId=String(b.task_id||""), proof=String(b.proof||"").trim().slice(0,2000);
  if (!taskId || !proof) throw Object.assign(new Error("Task and proof are required."), {statusCode:400});
  const t=await db.query("SELECT id FROM tasks WHERE id=$1 AND active=true",[taskId]);
  if (!t.rowCount) throw Object.assign(new Error("Task is not available."), {statusCode:404});
  const prior=await db.query("SELECT id FROM submissions WHERE user_id=$1 AND task_id=$2 AND status IN ('pending','approved')",[u.id,taskId]);
  if(prior.rowCount) throw Object.assign(new Error("You have already submitted this task."),{statusCode:409});
  await db.query("INSERT INTO submissions(user_id,task_id,proof,status) VALUES($1,$2,$3,'pending')",[u.id,taskId,proof]);
  return {ok:true,status:"pending"};
});