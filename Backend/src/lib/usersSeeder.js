import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import connectDB from "./connectDB.js";

// Sample users data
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

// Seed users function
export const seedUsers = async () => {
  try {
    console.log("🌱 Starting user seeding process...");

    // Connect to database
    await connectDB();

    // Check if users already exist
    const existingUsersCount = await User.countDocuments();
    if (existingUsersCount > 0) {
      console.log(
        `⚠️  Database already has ${existingUsersCount} users. Skipping seeding.`
      );
      console.log(
        "💡 To force reseed, delete existing users first or use clearAndSeed function."
      );
      return;
    }

    console.log("📝 Creating sample users...");

    // Hash passwords and create users
    const usersToInsert = await Promise.all(
      sampleUsers.map(async (userData) => {
        const hashedPassword = await bcrypt.hash(userData.password, 12);
        return {
          ...userData,
          password: hashedPassword,
        };
      })
    );

    // Insert users into database
    const createdUsers = await User.insertMany(usersToInsert);

    console.log(
      `✅ Successfully seeded ${createdUsers.length} users to the database!`
    );
    console.log("👥 Created users:");
    createdUsers.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.username} (${user.email})`);
    });

    return createdUsers;
  } catch (error) {
    console.error("❌ Error seeding users:", error);
    throw error;
  }
};

// Clear all users and reseed
export const clearAndSeedUsers = async () => {
  try {
    console.log("🗑️  Clearing existing users...");

    // Connect to database
    await connectDB();

    // Delete all existing users
    const deleteResult = await User.deleteMany({});
    console.log(`🗑️  Deleted ${deleteResult.deletedCount} existing users.`);

    // Seed new users
    await seedUsers();
  } catch (error) {
    console.error("❌ Error in clearAndSeedUsers:", error);
    throw error;
  }
};

// Get seeded users info
export const getSeedInfo = () => {
  console.log("📋 Sample Users Information:");
  console.log("==========================");
  sampleUsers.forEach((user, index) => {
    console.log(`${index + 1}. Username: ${user.username}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Password: ${user.password}`);
    console.log(`   Image: ${user.image}`);
    console.log("   ---");
  });
  console.log("💡 All users have the same password: 'password123'");
};

// Export for direct usage
export default seedUsers;
