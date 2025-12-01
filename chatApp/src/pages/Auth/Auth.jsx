import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./Login/Login";
import Register from "./Register/Register";
import ForgotPassword from "./ForgotPassword/ForgotPassword";
import ResetPassword from "./ResetPassword/ResetPassword";
import styles from "./Auth.module.css";

const Auth = () => {
  return (
    <div>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route
          path="reset-password/:userId/:token"
          element={<ResetPassword />}
        />
        <Route path="*" element={<Navigate to="login" replace />} />
      </Routes>
    </div>
  );
};

export default Auth;
