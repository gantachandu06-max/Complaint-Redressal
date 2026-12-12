const Complaint = require("../models/Complaint");

// LG-14 Limit rule: unresolved complaints older than 7 days are flagged.
async function refreshEscalations() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const result = await Complaint.updateMany(
    { status: { $ne: "resolved" }, createdAt: { $lte: sevenDaysAgo }, isEscalated: false },
    { $set: { isEscalated: true } }
  );
  if (result.modifiedCount > 0) {
    console.log(`${result.modifiedCount} complaint(s) escalated.`);
  }
}
module.exports = { refreshEscalations };
