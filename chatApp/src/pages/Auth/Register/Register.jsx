import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  getuser,
  registerUser,
  selectAuthError,
  selectAuthLoading,
} from "../../../Redux/slices/authSlice";
import styles from "./Register.module.css";
import floatingStyles from "../FloatingLabel.module.css";
import { validateUserRegistration } from "../../../utils/validation";
import { showSuccessToast, showErrorToast } from "../../../utils/toast";
import Loading from "../../../components/loading/loading";

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);
  const user = useSelector(getuser);
  console.log("🚀 ~ Register ~ user:", user);
  console.log("🚀 ~ Register ~ error:", error?.message);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [validationErrors, setValidationErrors] = useState({});

  // Watch for Redux error state changes
  useEffect(() => {
    if (error) {
      const errorMessage = error || "Registration failed";
      showErrorToast(errorMessage);
    }
  }, [error]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { error: validationError } = validateUserRegistration(formData);
    if (validationError) {
      const errors = {};
      validationError.details.forEach((detail) => {
        errors[detail.path[0]] = detail.message;
      });
      setValidationErrors(errors);
      console.log("🚀 ~ handleSubmit ~ errors:", errors);
      showErrorToast("Please fix the validation errors");
      return;
    }

    try {
      const resultAction = await dispatch(registerUser(formData));
      console.log("🚀 ~ handleSubmit ~ resultAction:", resultAction);

      if (registerUser.fulfilled.match(resultAction)) {
        showSuccessToast(
          resultAction.payload?.message ||
            "Account created successfully! Please login."
        );
        navigate("/auth/login");
      }
      // Let Redux handle the error state, no need for manual error handling here
    } catch (err) {
      console.error("Registration failed:", err);
      // This catch will rarely execute since Redux handles the promise rejection
    }
  };

  return (
    <div className={styles.registerContainer}>
      <div className={styles.registerBox}>
        <h2>Create Account</h2>
        <form onSubmit={handleSubmit}>
          <div className={`${styles.formGroup} ${floatingStyles.inputGroup}`}>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder=" "
              className={`${floatingStyles.inputField} ${
                validationErrors.username ? floatingStyles.error : ""
              }`}
            />
            <label className={floatingStyles.floatingLabel}>Username</label>
            {validationErrors.username && (
              <span className={floatingStyles.errorMessage}>
                {validationErrors.username}
              </span>
            )}
          </div>

          <div className={`${styles.formGroup} ${floatingStyles.inputGroup}`}>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder=" "
              className={`${floatingStyles.inputField} ${
                validationErrors.email ? floatingStyles.error : ""
              }`}
            />
            <label className={floatingStyles.floatingLabel}>Email</label>
            {validationErrors.email && (
              <span className={floatingStyles.errorMessage}>
                {validationErrors.email}
              </span>
            )}
          </div>

          <div className={`${styles.formGroup} ${floatingStyles.inputGroup}`}>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder=" "
              className={`${floatingStyles.inputField} ${
                validationErrors.password ? floatingStyles.error : ""
              }`}
            />
            <label className={floatingStyles.floatingLabel}>Password</label>
            {validationErrors.password && (
              <span className={floatingStyles.errorMessage}>
                {validationErrors.password}
              </span>
            )}
          </div>

          <div className={styles.passwordRequirements}>
            <p>Password must:</p>
            <ul>
              <li className={formData.password.length >= 8 ? styles.valid : ""}>
                Be at least 8 characters long
              </li>
              <li
                className={/[A-Z]/.test(formData.password) ? styles.valid : ""}
              >
                Include an uppercase letter
              </li>
              <li
                className={/[a-z]/.test(formData.password) ? styles.valid : ""}
              >
                Include a lowercase letter
              </li>
              <li className={/\d/.test(formData.password) ? styles.valid : ""}>
                Include a number
              </li>
            </ul>
          </div>

          <button
            type="submit"
            className={styles.registerButton}
            disabled={loading}
          >
            {loading ? (
              <Loading width="30px" height="30px" />
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <div className={styles.login}>
          Already have an account? <Link to="/auth/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
