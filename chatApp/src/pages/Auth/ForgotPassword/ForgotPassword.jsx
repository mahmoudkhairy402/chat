import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  forgotPassword,
  selectAuthError,
  selectAuthLoading,
  selectPasswordResetStatus,
} from "../../../redux/slices/authSlice";
import styles from "./ForgotPassword.module.css";
import floatingStyles from "../FloatingLabel.module.css";

const ForgotPassword = () => {
  const dispatch = useDispatch();
  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);
  const resetStatus = useSelector(selectPasswordResetStatus);

  const [email, setEmail] = useState("");
  const [validationError, setValidationError] = useState("");

  const handleChange = (e) => {
    setEmail(e.target.value);
    if (validationError) setValidationError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic email validation
    if (!email) {
      setValidationError("Email is required");
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setValidationError("Please enter a valid email address");
      return;
    }

    try {
      await dispatch(forgotPassword(email));
    } catch (err) {
      console.error("Password reset request failed:", err);
    }
  };

  if (resetStatus === "email-sent") {
    return (
      <div className={styles.forgotContainer}>
        <div className={styles.forgotBox}>
          <h2>Check Your Email</h2>
          <p className={styles.successMessage}>
            We've sent password reset instructions to your email address. Please
            check your inbox and follow the instructions to reset your password.
          </p>
          <div className={styles.links}>
            <Link to="/auth/login" className={styles.backToLogin}>
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.forgotContainer}>
      <div className={styles.forgotBox}>
        <h2>Reset Password</h2>
        <p className={styles.instruction}>
          Enter your email address and we'll send you instructions to reset your
          password.
        </p>

        <form onSubmit={handleSubmit}>
          <div className={`${styles.formGroup} ${floatingStyles.inputGroup}`}>
            <input
              type="email"
              value={email}
              onChange={handleChange}
              placeholder=" "
              className={`${floatingStyles.inputField} ${
                validationError ? floatingStyles.error : ""
              }`}
            />
            <label className={floatingStyles.floatingLabel}>
              Email Address
            </label>
            {validationError && (
              <span className={floatingStyles.errorMessage}>
                {validationError}
              </span>
            )}
          </div>

          <button
            type="submit"
            className={styles.resetButton}
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Instructions"}
          </button>

          {error && <div className={styles.errorMessage}>{error.message}</div>}
        </form>

        <div className={styles.links}>
          <Link to="/auth/login" className={styles.backToLogin}>
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
