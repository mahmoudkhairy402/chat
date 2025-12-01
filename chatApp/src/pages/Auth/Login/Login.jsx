import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  loginUser,
  selectAuthError,
  selectAuthLoading,
} from "../../../Redux/slices/authSlice";
import styles from "./Login.module.css";
import floatingStyles from "../FloatingLabel.module.css";
import { validateUserLogin } from "../../../utils/validation";
import { showSuccessToast, showErrorToast } from "../../../utils/toast";
import Loading from "../../../components/loading/loading";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [validationErrors, setValidationErrors] = useState({});

  // Watch for Redux error state changes
  useEffect(() => {
    if (error) {
      const errorMessage = error || "Login failed";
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

    // Validate form data
    const { error: validationError } = validateUserLogin(formData);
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
      const resultAction = await dispatch(loginUser(formData));
      console.log("🚀 ~ handleSubmit ~ resultAction:", resultAction);

      if (loginUser.fulfilled.match(resultAction)) {
        showSuccessToast(
          resultAction.payload?.message || "Login successful! Welcome back."
        );
        navigate("/chat"); // Redirect to home page on successful login
      }
      // Let Redux handle the error state, no need for manual error handling here
    } catch (err) {
      console.error("Login failed:", err);
      // This catch will rarely execute since Redux handles the promise rejection
    }
  };

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginBox}>
        <h2>Welcome Back</h2>
        <form onSubmit={handleSubmit}>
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

          <div className={styles.forgotPassword}>
            <Link to="/auth/forgot-password">Forgot Password?</Link>
          </div>

          <button
            type="submit"
            className={`${styles.loginButton}`}
            disabled={loading}
            style={{
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? <Loading width="30px" height="30px" /> : "Login"}
          </button>
        </form>

        <div className={styles.register}>
          Don't have an account? <Link to="/auth/register">Sign up</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
