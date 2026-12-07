// Demo data for quick testing.
//   npm run seed:demo          -> 3 staff accounts + 12 sample complaints in "Demo Gram"
//   npm run seed:demo:clear    -> removes only the demo data
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Complaint = require("../models/Complaint");
const { CATEGORY_DEPARTMENT } = require("../utils/workflow");

const AREA = { districtCode: "90001", district: "Visakhapatnam", mandalCode: "90101", mandal: "Anandapuram", villageCode: "90201", village: "Demo Gram" };
const STEPS = [
  ["Pending Ward Review", "Complaint Submitted"], ["Verified", "Verified by Ward Member"], ["Forwarded to Panchayat Office", "Forwarded to Panchayat Office"],
  ["Received by Panchayat Office", "Accepted by Panchayat Office"], ["Forwarded to Department", "Forwarded to Department"], ["Accepted by Department", "Accepted by Department Officer"],
  ["Assigned to Field Staff", "Assigned to Field Staff"], ["Inspection Scheduled", "Inspection Scheduled"], ["In Progress", "Work Started"], ["Resolved", "Resolved by Department Officer"]
];
const SAMPLE = [
  ["Road Problems", "Big potholes near the school road", 0], ["Water Supply", "No drinking water for 3 days", 1], ["Electricity", "Street lights not working", 2],
  ["Road Problems", "Damaged culvert on the village road", 3], ["Road Problems", "Broken road near the temple", 4], ["Sanitation", "Garbage not collected for a week", 5],
  ["Road Problems", "Potholes near the bus stop", 6], ["Road Problems", "Road cave-in after rain", 7], ["Road Problems", "Mud road needs gravel", 8],
  ["Road Problems", "Pothole repair near the market", 9], ["Water Supply", "Pipeline leakage in ward 1", 9], ["Other", "Public notice board broken", 0]
];

(async () => {
  await connectDB();

  await Complaint.deleteMany({ demo: true });
  await User.deleteMany({ demo: true });
  if (process.argv.includes("--clear")) { console.log("Demo data removed."); return mongoose.disconnect(); }

  const staff = [
    { role: "ward", name: "Demo Ward Member", mobile: "9000000001", wardNumber: "1" },
    { role: "panchayat", name: "Demo Panchayat Secretary", mobile: "9000000002" },
    { role: "officer", name: "Demo Roads Officer", mobile: "9000000003", department: "Roads & Buildings" }
  ];
  for (const s of staff) await User.create({ ...AREA, ...s, password: "Demo@1234", status: "approved", approvedAt: new Date(), demo: true });

  const names = ["Ravi Kumar", "Lakshmi Devi", "Suresh Babu", "Anitha", "Venkata Rao", "Padma"];
  const now = Date.now();
  for (let n = 0; n < SAMPLE.length; n++) {
    const [category, description, step] = SAMPLE[n];
    const t0 = now - (SAMPLE.length - n) * 36 * 3600 * 1000;
    const c = {
      ...AREA, demo: true, complaintId: "GC-DEMO" + String(n + 1).padStart(3, "0"), name: names[n % names.length], mobile: "98480" + String(10000 + n),
      wardNumber: "1", complaintLocation: "Near main street, Demo Gram", category, description, status: STEPS[step][0],
      history: STEPS.slice(0, step + 1).map(([, action], i) => ({ action, byName: "demo", byRole: "demo", date: new Date(t0 + i * 4 * 3600 * 1000) }))
    };
    if (step >= 4) c.departmentName = CATEGORY_DEPARTMENT[category];
    if (step >= 6) { c.fieldStaffName = "Ramesh (Field Staff)"; c.fieldStaffMobile = "9876543210"; }
    if (step >= 7) { c.inspectionDate = new Date(t0 + 86400000).toISOString().slice(0, 10); c.inspectionTime = "10:30"; }
    if (step === 9) c.resolutionNotes = "Work completed and verified on site.";
    await Complaint.create(c);
  }
  console.log("Demo data created. Staff mobiles 9000000001 (Ward), 9000000002 (Panchayat), 9000000003 (Officer), password Demo@1234");
  await mongoose.disconnect();
})().catch(e => { console.error(e); process.exit(1); });
