const router = require("express").Router();
const {
  createComplaint, getComplaints, getComplaintById,
  updateComplaint, deleteComplaint, resolveComplaint
} = require("../controllers/complaintController");
const { authenticateToken, allowOfficer } = require("../middleware/authMiddleware");

router.use(authenticateToken);
router.post("/", createComplaint);
router.get("/", getComplaints);
router.get("/:id", getComplaintById);
router.put("/:id", updateComplaint);
router.delete("/:id", deleteComplaint);
router.patch("/:id/resolve", allowOfficer, resolveComplaint);

module.exports = router;
