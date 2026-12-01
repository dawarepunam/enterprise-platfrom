const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const MODULE_USERS = [
  { role: "ADMIN", name: "Admin User", email: "admin@gmail.com", department: "Executive", password: "Admin@123" },
  { role: "HR", name: "HR Manager", email: "hr@gmail.com", department: "HR", password: "Hr@12345" },
  { role: "PROJECT_MANAGER", name: "Project Manager", email: "pm@gmail.com", department: "Development", password: "Pm@12345" },
  { role: "PRODUCT_MANAGER", name: "Product Manager", email: "productmanager@gmail.com", department: "Product", password: "Prod@1234" },
  { role: "TEAM_LEAD", name: "Team Lead", email: "teamlead@gmail.com", department: "Development", password: "Lead@1234" },
  { role: "MEMBER", name: "Employee User", email: "employee@gmail.com", department: "Development", password: "Emp@12345" },
  { role: "MARKETING", name: "Marketing User", email: "marketing@gmail.com", department: "Marketing", password: "Mkt@12345" },
  { role: "CALLING", name: "Calling User", email: "calling@gmail.com", department: "Calling", password: "Call@1234" },
  { role: "SALES", name: "Sales User", email: "sales@gmail.com", department: "Sales", password: "Sales@123" },
  { role: "CLIENT", name: "Client User", email: "client@gmail.com", department: "Client Portal", password: "Client@123" },
];

/**
 * Ensures one active user exists per module role.
 * When resetExisting is true, updates existing users' email/password to the default values.
 */
async function ensureModuleUsers({ resetExisting = false } = {}) {
  const results = [];

  for (const entry of MODULE_USERS) {
    let user = await User.findOne({ email: entry.email }).select("+password");
    if (!user && resetExisting) {
      user = await User.findOne({ role: entry.role }).select("+password");
    }

    if (user) {
      if (resetExisting) {
        user.email = entry.email;
        user.password = entry.password;
        user.status = "ACTIVE";
        if (!user.role) user.role = entry.role;
        await user.save();
        results.push({ action: "UPDATED", role: user.role, email: user.email, password: entry.password });
      } else {
        results.push({ action: "EXISTS", role: user.role, email: user.email, password: "(unchanged)" });
      }
      continue;
    }

    user = await User.create({
      name: entry.name,
      email: entry.email,
      password: entry.password,
      role: entry.role,
      department: entry.department,
      status: "ACTIVE",
    });
    results.push({ action: "CREATED", role: user.role, email: user.email, password: entry.password });
  }

  return results;
}

if (require.main === module) {
  (async () => {
    await connectDB();
    const results = await ensureModuleUsers({ resetExisting: true });
    console.log("\nModule Login Credentials:");
    console.table(results);
    await mongoose.disconnect();
    process.exit(0);
  })().catch(async (err) => {
    console.error("Failed to seed/update module users:", err);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
}

module.exports = { MODULE_USERS, ensureModuleUsers };
