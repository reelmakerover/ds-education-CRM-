require('dotenv').config();
const { sequelize } = require('./config/db');
require('./models'); // Load all models
const User = require('./models/User');

async function seed() {
  await sequelize.authenticate();
  await sequelize.sync();

  // Create Superadmin
  const superadminExists = await User.findOne({ where: { email: 'superadmin@dseducation.com' } });
  if (!superadminExists) {
    await User.create({
      name: "Super Admin",
      email: "superadmin@dseducation.com",
      password: "Admin@123",
      role: "superadmin"
    });
    console.log("✅ Superadmin Created!");
  } else {
    console.log("ℹ️  Superadmin already exists.");
  }

  // Create Admin
  const adminExists = await User.findOne({ where: { email: 'admin@dseducation.com' } });
  if (!adminExists) {
    await User.create({
      name: "Admin",
      email: "admin@dseducation.com",
      password: "Admin@123",
      role: "admin"
    });
    console.log("✅ Admin Created!");
  } else {
    console.log("ℹ️  Admin already exists.");
  }

  console.log("\n🎉 DONE! Use these credentials to login:\n");
  console.log("------------------------------------------");
  console.log("👑 SUPERADMIN");
  console.log("   Email   : superadmin@dseducation.com");
  console.log("   Password: Admin@123");
  console.log("------------------------------------------");
  console.log("🛡️  ADMIN");
  console.log("   Email   : admin@dseducation.com");
  console.log("   Password: Admin@123");
  console.log("------------------------------------------\n");

  process.exit(0);
}

seed().catch(err => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
