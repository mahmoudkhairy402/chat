import cloudinary from "../lib/cloudinary.js";
import User, {
  validateUserLogin,
  validateUserRegistration,
} from "../models/user.model.js";
import bcrypt from "bcryptjs";
export const register = async (req, res) => {
  const { error } = validateUserRegistration(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  //!prevent dublication
  const existingUser = await User.findOne({ email: req.body.email });
  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }
  try {
    const user = new User(req.body);
    user.password = await bcrypt.hash(user.password, 10);

    //!genetrate token and store it in cookie
    const token = user.generateAuthToken();
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: "/", // Add path for consistency
    });
    await user.save();
    const response = {  
      id: user._id,
      userName: user.username,
      email: user.email,
      image: user.image,
    };

    res
      .status(201)
      .json({ message: "User registered successfully", user: response });
  } catch (error) {
    //console.error("Register Error:", error); // يطبع الخطأ كامل في الكونسول
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

//! Login
export const login = async (req, res) => {
  const { error } = validateUserLogin(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(400).json({ message: "Invalid email " });
    }
    const isPassMatch = await user.comparePassword(req.body.password);
    //! or
    // const isPassMatch = await bcrypt.compare(req.body.password, user.password);
    if (!isPassMatch) {
      return res.status(400).json({ message: "Invalid  password" });
    }

    // Login successful
    const userResponse = {
      _id: user._id,
      username: user.username,
      email: user.email,
      image: user.image,
    };
    const token = user.generateAuthToken(); // Assuming you have a method to generate JWT in User model
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: "/", // Add path for consistency
    });
    res.status(200).json({
      success: true,
      message: "Login successful",
      user: userResponse,
    });
  } catch (error) {
    console.log("🚀 ~ login ~ error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

//! Logout
export const logout = (req, res) => {
  try {
    if (!req.cookies.token) {
      return res.status(400).json({
        success: false,
        message: "You are already logged out",
      });
    }
    // إزالة الكوكي مع إضافة خيارات أمان إضافية
    res.cookie("token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
      path: "/",
      maxAge: 0,
      expires: new Date(0),
    });

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.log("🚀 ~ logout ~ error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: process.env.NODE_ENV === "production" ? undefined : error.message,
    });
  }
};

//! Update Profile
export const updateProfile = async (req, res) => {
  try {
    console.log("🚀 ~ updateProfile ~ req.body:", req.body);
    console.log(
      "🚀 ~ updateProfile ~ req.user:",
      req.user ? "User exists" : "No user"
    );

    const { image, username } = req.body;

    if (!image) {
      console.log("🚀 ~ updateProfile ~ No image provided");
      return res.status(400).json({ message: "Image is required" });
    }

    if (!username) {
      console.log("🚀 ~ updateProfile ~ No username provided");
      return res.status(400).json({ message: "Username is required" });
    }

    // req.user is already the full user document from verifyToken middleware
    const user = req.user;
    if (!user) {
      console.log("🚀 ~ updateProfile ~ User not found in request");
      return res.status(404).json({ message: "User not found" });
    }

    console.log("🚀 ~ updateProfile ~ Starting cloudinary upload");
    // Upload image to cloudinary
    const result = await cloudinary.uploader.upload(image, {
      folder: "user_profiles",
    });
    console.log("🚀 ~ updateProfile ~ Cloudinary upload successful");

    // Update user fields
    user.image = result.secure_url;
    user.username = username;

    console.log("🚀 ~ updateProfile ~ Saving user to database");
    // Save the updated user
    await user.save();
    console.log("🚀 ~ updateProfile ~ User saved successfully");

    const userResponse = {
      _id: user._id,
      username: user.username,
      email: user.email,
      image: user.image,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: userResponse,
    });
  } catch (error) {
    console.log("🚀 ~ updateProfile ~ error:", error);
    console.log("🚀 ~ updateProfile ~ error message:", error.message);
    console.log("🚀 ~ updateProfile ~ error stack:", error.stack);
    res.status(500).json({
      message: "Internal Server Error",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

//! Check Auth
export const checkAuth = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    const userResponse = {
      _id: user._id,
      username: user.username,
      email: user.email,
      image: user.image,
    };

    res.status(200).json({
      success: true,
      message: "User authenticated",
      user: userResponse,
    });
  } catch (error) {
    console.log("error in checkauth function ", error.message);
    res.status(500).json({
      success: false,
      message: "internal server error",
    });
  }
};
