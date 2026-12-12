const Complaint = require("../models/Complaint");

exports.createComplaint = async (req, res, next) => {
  try {
    const { title, description, category } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ message: "Title, description and category are required." });
    }
    const complaint = await Complaint.create({
      title, description, category, submittedBy: req.user._id
    });
    res.status(201).json({ message: "Complaint submitted successfully", complaint });
  } catch (err) { next(err); }
};

exports.getComplaints = async (req, res, next) => {
  try {
    // Ordinary users see only their own complaints; officers can see all.
    const filter = req.user.role === "officer" ? {} : { submittedBy: req.user._id };
    const complaints = await Complaint.find(filter)
      .populate("submittedBy", "name email")
      .populate("resolvedBy", "name email")
      .sort({ createdAt: -1 });
    res.json({ count: complaints.length, complaints });
  } catch (err) { next(err); }
};

exports.getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate("submittedBy", "name email")
      .populate("resolvedBy", "name email");
    if (!complaint) return res.status(404).json({ message: "Complaint not found." });
    if (req.user.role !== "officer" && complaint.submittedBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can view only your own complaints." });
    }
    res.json({ complaint });
  } catch (err) { next(err); }
};

exports.updateComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found." });
    if (complaint.submittedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can update only your own complaint." });
    }
    if (complaint.status === "resolved") {
      return res.status(400).json({ message: "A resolved complaint cannot be edited." });
    }
    const allowed = ["title", "description", "category"];
    allowed.forEach(key => { if (req.body[key] !== undefined) complaint[key] = req.body[key]; });
    await complaint.save();
    res.json({ message: "Complaint updated successfully", complaint });
  } catch (err) { next(err); }
};

exports.deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found." });
    if (req.user.role !== "officer" && complaint.submittedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You cannot delete this complaint." });
    }
    await complaint.deleteOne();
    res.json({ message: "Complaint deleted successfully." });
  } catch (err) { next(err); }
};

exports.resolveComplaint = async (req, res, next) => {
  try {
    const { resolutionNote } = req.body;
    if (!resolutionNote || !resolutionNote.trim()) {
      return res.status(400).json({ message: "A resolution note is required before closing a complaint." });
    }
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found." });
    if (complaint.status === "resolved") {
      return res.status(400).json({ message: "This complaint is already resolved." });
    }
    complaint.status = "resolved";
    complaint.resolutionNote = resolutionNote.trim();
    complaint.resolvedBy = req.user._id;
    complaint.resolvedAt = new Date();
    await complaint.save();
    res.json({ message: "Complaint resolved successfully", complaint });
  } catch (err) { next(err); }
};
