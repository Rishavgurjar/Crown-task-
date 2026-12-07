const { handler, body } = require("./_lib");
exports.handler = handler(async (e,u,db)=>{
  if(e.httpMethod!=="POST") throw Object.assign(new Error("Method not allowed."),{statusCode:405});
  const b=body(e), upi=String(b.upi_id||"").trim(), amount=Number(b.amount);
  if(!/^[\w.-]{2,}@[A-Za-z]{2,}$/.test(upi)) throw Object.assign(new Error("Enter a valid UPI ID."),{statusCode:400});
  if(!Number.isFinite(amount)||amount<=0||amount>5000) throw Object.assign(new Error("Amount must be between ₹1 and ₹5,000."),{statusCode:400});
  const c=await db.query("SELECT COALESCE(SUM(amount),0) AS balance FROM ledger WHERE user_id=$1 AND status='approved'",[u.id]);
  if(Number(c.rows[0].balance)<amount) throw Object.assign(new Error("Insufficient approved balance."),{statusCode:400});
  await db.query("INSERT INTO withdrawals(user_id,upi_id,amount,status) VALUES($1,$2,$3,'pending')",[u.id,upi,amount]);
  return {ok:true,status:"pending",message:"Request submitted for manual review. This does not trigger an automatic payment."};
});