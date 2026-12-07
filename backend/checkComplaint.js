
require("dotenv").config();
const mongoose = require("mongoose");
const Complaint = require("./src/models/Complaint");
const User = require("./src/models/User");

async function checkComplaint() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const complaint = await Complaint.findOne({
      complaintId: "GC-09063934"
    }).select(
      "complaintId citizenName village villageCode wardNumber districtCode mandalCode status"
    ).lean();

    console.log("\nCOMPLAINT DETAILS:");
    console.table(complaint ? [complaint] : []);

    const ward = await User.findOne({
      role: "ward",
      name: "sam"
    }).select(
      "name village villageCode wardNumber districtCode mandalCode status"
    ).lean();

    console.log("\nWARD MEMBER DETAILS:");
    console.table(ward ? [ward] : []);

  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
  }
}

checkComplaint();
