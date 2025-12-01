import dotenv from "dotenv";

// Load environment variables FIRST
dotenv.config();

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./src/models/user.model.js";
import connectDB from "./src/lib/connectDB.js";

// Debug: Check if environment variables are loaded
console.log("🔍 Environment check:");
console.log("MONGO_URI exists:", !!process.env.MONGO_URI);
console.log("NODE_ENV:", process.env.NODE_ENV);

const sampleUsers = [
  {
    username: "Mahoud_Khairy",
    email: "khairy@example.com",
    password: "password123",
    image: "https://randomuser.me/api/portraits/men/1.jpg",
  },
  {
    username: "ehab_youssef",
    email: "ehab@example.com",
    password: "password123",
    image: "https://randomuser.me/api/portraits/women/1.jpg",
  },
  {
    username: "mike_johnson",
    email: "mike.johnson@example.com",
    password: "password123",
    image: "https://randomuser.me/api/portraits/men/2.jpg",
  },
  {
    username: "sarah_wilson",
    email: "sarah.wilson@example.com",
    password: "password123",
    image: "https://randomuser.me/api/portraits/women/2.jpg",
  },
  {
    username: "alex_brown",
    email: "alex.brown@example.com",
    password: "password123",
    image: "https://randomuser.me/api/portraits/men/3.jpg",
  },
  {
    username: "emily_davis",
    email: "emily.davis@example.com",
    password: "password123",
    image: "https://randomuser.me/api/portraits/women/3.jpg",
  },
  {
    username: "david_miller",
    email: "david.miller@example.com",
    password: "password123",
    image: "https://randomuser.me/api/portraits/men/4.jpg",
  },
  {
    username: "lisa_garcia",
    email: "lisa.garcia@example.com",
    password: "password123",
    image: "https://randomuser.me/api/portraits/women/4.jpg",
  },
  {
    username: "tom_anderson",
    email: "tom.anderson@example.com",
    password: "password123",
    image: "https://randomuser.me/api/portraits/men/5.jpg",
  },
  {
    username: "maria_rodriguez",
    email: "maria.rodriguez@example.com",
    password: "password123",
    image: "https://randomuser.me/api/portraits/women/5.jpg",
  },
];

const AssignManyUsers = async () => {
  try {
    console.log("🌱 Starting user seeding process...");

    // Connect to database
    await connectDB();

    // Check if users already exist
    const existingUsersCount = await User.countDocuments();
    if (existingUsersCount > 0) {
      console.log(`⚠️  Database already has ${existingUsersCount} users.`);
      console.log(
        "💡 Use 'ClearAndSeed' to force reseed or delete users manually."
      );
      process.exit(0);
    }

    console.log("🔐 Hashing passwords...");

    // Hash passwords before inserting
    const hashedUsers = await Promise.all(
      sampleUsers.map(async (user) => {
        const hashedPassword = await bcrypt.hash(user.password, 12);
        return {
          ...user,
          password: hashedPassword,
        };
      })
    );

    console.log("📝 Inserting users into database...");
    const insertedUsers = await User.insertMany(hashedUsers);

    console.log(`✅ Successfully seeded ${insertedUsers.length} users!`);
    console.log("👥 Created users:");
    insertedUsers.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.username} (${user.email})`);
    });

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding users:", error);
    if (error.code === 11000) {
      console.error("💡 Duplicate key error - some users might already exist");
    }
    process.exit(1);
  }
};

// Clear all users and reseed
const ClearAndSeed = async () => {
  try {
    console.log("🗑️  Clearing existing users...");

    // Connect to database
    await connectDB();

    // Delete all existing users
    const deleteResult = await User.deleteMany({});
    console.log(`🗑️  Deleted ${deleteResult.deletedCount} existing users.`);

    console.log("🔐 Hashing passwords...");

    // Hash passwords before inserting
    const hashedUsers = await Promise.all(
      sampleUsers.map(async (user) => {
        const hashedPassword = await bcrypt.hash(user.password, 12);
        return {
          ...user,
          password: hashedPassword,
        };
      })
    );

    console.log("📝 Inserting new users...");
    const insertedUsers = await User.insertMany(hashedUsers);

    console.log(`✅ Successfully reseeded ${insertedUsers.length} users!`);
    console.log("👥 Created users:");
    insertedUsers.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.username} (${user.email})`);
    });

    process.exit(0);
  } catch (error) {
    console.error("❌ Error in ClearAndSeed:", error);
    process.exit(1);
  }
};

// Show usage information
const showUsage = () => {
  console.log("📖 User Seeder Usage:");
  console.log("====================");
  console.log(
    "node seedUsers.js AssignManyUsers  - Seed users (only if database is empty)"
  );
  console.log(
    "node seedUsers.js ClearAndSeed     - Clear existing users and reseed"
  );
  console.log("");
  console.log("💡 All users have password: 'password123'");
  console.log("📧 You can login with any user's email and the above password");
};

//! Usage Examples:
//! node seedUsers.js AssignManyUsers
//! node seedUsers.js ClearAndSeed

const command = process.argv[2];

switch (command) {
  case "AssignManyUsers":
    AssignManyUsers();
    break;
  case "ClearAndSeed":
    ClearAndSeed();
    break;
  default:
    showUsage();
    process.exit(0);
}
