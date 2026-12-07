
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./src/models/User");

async function checkUsers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB Connected Successfully!");

    const roleCounts = await User.aggregate([
      {
        $group: {
          _id: "$role",
          count: { $sum: 1 }
        }
      }
    ]);

    console.log("\nUSER ROLE COUNTS:");
    console.table(roleCounts);

    const users = await User.find({})
      .select("name role status districtCode district mandalCode mandal villageCode village")
      .lean();

    console.log("\nALL REGISTERED USERS:");
    console.table(users);

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

checkUsers();
