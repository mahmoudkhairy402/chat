import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import {
  resetPassword,
  selectAuthError,
  selectAuthLoading,
} from "../../../Redux/slices/authSlice";
import styles from "./ResetPassword.module.css";

const ResetPassword = () => {
  const { userId, token } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationErrors, setValidationErrors] = useState({});

  const validatePassword = () => {
    const errors = {};

    if (!password) {
      errors.password = "Password is required";
    } else if (password.length < 8) {
      errors.password = "Password must be at least 8 characters long";
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = validatePassword();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    try {
      const resultAction = await dispatch(
        resetPassword({ userId, token, password })
      );
      if (resetPassword.fulfilled.match(resultAction)) {
        navigate("/auth/login");
      }
    } catch (err) {
      console.error("Password reset failed:", err);
    }
  };

  return (
    <div className={styles.resetContainer}>
      <div className={styles.resetBox}>
        <h2>Set New Password</h2>
        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (validationErrors.password) {
                  setValidationErrors((prev) => ({ ...prev, password: "" }));
                }
              }}
              placeholder="New Password"
              className={validationErrors.password ? styles.errorInput : ""}
            />
            {validationErrors.password && (
              <span className={styles.errorText}>
                {validationErrors.password}
              </span>
            )}
          </div>

          <div className={styles.formGroup}>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (validationErrors.confirmPassword) {
                  setValidationErrors((prev) => ({
                    ...prev,
                    confirmPassword: "",
                  }));
                }
              }}
              placeholder="Confirm New Password"
              className={
                validationErrors.confirmPassword ? styles.errorInput : ""
              }
            />
            {validationErrors.confirmPassword && (
              <span className={styles.errorText}>
                {validationErrors.confirmPassword}
              </span>
            )}
          </div>

          <div className={styles.passwordRequirements}>
            <p>Password must:</p>
            <ul>
              <li className={password.length >= 8 ? styles.valid : ""}>
                Be at least 8 characters long
              </li>
              <li className={/[A-Z]/.test(password) ? styles.valid : ""}>
                Include an uppercase letter
              </li>
              <li className={/[a-z]/.test(password) ? styles.valid : ""}>
                Include a lowercase letter
              </li>
              <li className={/\d/.test(password) ? styles.valid : ""}>
                Include a number
              </li>
            </ul>
          </div>

          <button
            type="submit"
            className={styles.resetButton}
            disabled={loading}
          >
            {loading ? "Resetting Password..." : "Reset Password"}
          </button>

          {error && <div className={styles.errorMessage}>{error.message}</div>}
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
