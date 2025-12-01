import React, { useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { showSuccessToast, showErrorToast } from "../../../utils/toast";
import { PiUploadSimple, PiCamera } from "react-icons/pi";
import { RiDeleteBinLine } from "react-icons/ri";
import { IoArrowBack } from "react-icons/io5";
import defaultProfile from "../../../assets/anonymous-avatar-icon-25.jpg";
import {
  updateProfile,
  selectAuthLoading,
  selectAuthError,
  selectAuthUser,
} from "../../../Redux/slices/authSlice";
import Loading from "../../../components/loading/loading";
import styles from "./editProfile.module.css";

function SimpleEditProfile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const user = useSelector(selectAuthUser);
  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);

  const [formData, setFormData] = useState({
    username: user?.user?.username || "",
    image: null,
    imagePreview: user?.user?.image || null,
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        showErrorToast("Please select an image file (PNG, JPG, JPEG)");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showErrorToast("Please select an image smaller than 5MB");
        return;
      }

      try {
        const base64 = await convertToBase64(file);
        setFormData((prev) => ({
          ...prev,
          image: base64,
          imagePreview: base64,
        }));
      } catch (error) {
        console.error("Error converting to base64:", error);
        showErrorToast("Error processing image");
      }
    }
  };

  const handleRemoveImage = () => {
    setFormData((prev) => ({
      ...prev,
      image: null,
      imagePreview: null,
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.username.trim()) {
      showErrorToast("Username is required");
      return;
    }

    if (!formData.image) {
      showErrorToast("Profile image is required");
      return;
    }

    try {
      const result = await dispatch(
        updateProfile({
          username: formData.username.trim(),
          image: formData.image,
        })
      ).unwrap();
      console.log("🚀 ~ handleSubmit ~ result:", result);

      showSuccessToast("Profile updated successfully!");

      // Navigate back to profile or main page
      navigate("/profile");
    } catch (error) {
      showErrorToast(error?.message || "Failed to update profile");
    }
  };

  return (
    <div>
      <div className={styles.header}>
        <button
          className={styles.backButton}
          onClick={() => navigate(-1)}
          type="button"
        >
          <IoArrowBack size={20} />
        </button>
        <h1 className={styles.title}>Edit Profile</h1>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        {/* Profile Image Section */}
        <div className={styles.imageSection}>
          <div className={styles.imageContainer}>
            <div className={styles.profileImage}>
              <img
                src={formData.imagePreview || defaultProfile}
                alt="Profile"
                className={styles.image}
              />
              <div className={styles.imageOverlay}>
                <PiCamera size={24} />
              </div>
            </div>
          </div>

          <div className={styles.imageActions}>
            <button
              type="button"
              className={styles.uploadButton}
              onClick={() => fileInputRef.current?.click()}
            >
              <PiUploadSimple size={18} />
              Change Photo
            </button>

            {formData.imagePreview && (
              <button
                type="button"
                className={styles.removeButton}
                onClick={handleRemoveImage}
              >
                <RiDeleteBinLine size={18} />
                Remove
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className={styles.hiddenInput}
          />
        </div>

        {/* Username Section */}
        <div className={styles.inputSection}>
          <label htmlFor="username" className={styles.label}>
            Username
          </label>
          <input
            type="text"
            id="username"
            name="username"
            value={formData.username}
            onChange={handleInputChange}
            placeholder="Enter your username"
            className={styles.input}
            required
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className={styles.submitButton}
          disabled={loading}
        >
          {loading ? <Loading width="40px" height="40px" /> : "Update Profile"}
        </button>
      </form>
    </div>
  );
}

export default SimpleEditProfile;
