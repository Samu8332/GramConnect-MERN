
require("dotenv").config();

const connectDB = require("./config/db");
const app = require("./app");

const PORT = process.env.PORT || 5000;

if (
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.length < 16 ||
  /change-this/.test(process.env.JWT_SECRET)
) {
  if (process.env.NODE_ENV === "production") {
    console.error("Set a strong JWT_SECRET in .env");
    process.exit(1);
  }

  console.warn("WARNING: JWT_SECRET is weak. Change it before going live.");
}

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`GramConnect API running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Could not start:", error.message);
    process.exit(1);
  });
