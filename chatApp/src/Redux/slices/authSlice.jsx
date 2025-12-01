import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL;

export const registerUser = createAsyncThunk(
  "auth/register",
  async (userData) => {
    try {
      const response = await axios.post(
        `${BASE_URL}/api/auth/register`,
        userData
      );
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  }
);
export const loginUser = createAsyncThunk("auth/login", async (user) => {
  try {
    const response = await axios.post(`${BASE_URL}/api/auth/login`, user, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw error.response.data;
  }
});
export const checkAuth = createAsyncThunk("auth/checkAuth", async () => {
  try {
    const response = await axios.get(`${BASE_URL}/api/auth/checkAuth`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw error.response.data;
  }
});

export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async ({ username, image }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${BASE_URL}/api/auth/updateProfile`,
        { username, image },
        {
          withCredentials: true,
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { success: false, message: "Update failed" }
      );
    }
  }
);

export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${BASE_URL}/api/auth/logout`,
        {},
        {
          withCredentials: true, // Include cookies in the request
        }
      );
      return response.data;
    } catch (error) {
      const errorData = error.response?.data;

      // If already logged out, treat it as success
      if (
        error.response?.status === 400 &&
        errorData?.message === "You are already logged out"
      ) {
        return { success: true, message: "Already logged out" };
      }

      return rejectWithValue(
        errorData || { success: false, message: "Logout failed" }
      );
    }
  }
);

export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (email) => {
    try {
      const response = await axios.post(
        `${BASE_URL}/api/auth/forget-password`,
        { email }
      );
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  }
);

export const verifyResetToken = createAsyncThunk(
  "auth/verifyResetToken",
  async (token) => {
    try {
      const response = await axios.get(
        `${BASE_URL}/auth/verify-reset-token/${token}?lang=en`
      );
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  }
);

export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async ({ userId, token, password }) => {
    try {
      const response = await axios.post(
        `${BASE_URL}/api/auth/reset-password/${userId}/${token}`,
        {
          password,
        }
      );
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  }
);

const signupSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    loading: false,
    error: null,
    token: null,
    resetStatus: null, // Will track password reset status
  },
  reducers: {
    clearResetStatus: (state) => {
      state.resetStatus = null;
    },
    logout: (state) => {
      state.user = null;
      state.loading = false;
      state.error = null;
      state.resetStatus = null;
      localStorage.removeItem("token");
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        console.log(action.payload);
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        console.log(action.payload);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(checkAuth.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        console.log(action.payload);
      })
      .addCase(checkAuth.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(forgotPassword.pending, (state) => {
        state.loading = true;
        state.error = null;

        state.resetStatus = null;
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.resetStatus = "success";
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.resetStatus = "failed";
      })
      .addCase(verifyResetToken.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyResetToken.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(verifyResetToken.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(resetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
        state.resetStatus = "completed";
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = null;
        state.error = null;
        state.resetStatus = null;
        // Log the success message from backend
        console.log("Logout:", action.payload.message);
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.loading = false;
        // Clear user data even if logout API fails (except for server errors)
        const error = action.payload;
        if (
          error?.success === false &&
          error?.message !== "Internal Server Error"
        ) {
          // Clear user state for client-side errors or "already logged out"
          state.user = null;
          state.error = null;
          state.resetStatus = null;
        } else {
          // Keep error for actual server errors
          state.error = error?.message || "Logout failed";
        }
      })
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.error = null;
        console.log("Profile updated:", action.payload);
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });
  },
});

// Selectors
export const selectAuthError = (state) => state.auth.error;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthUser = (state) => state.auth.user;
export const getuser = (state) => state.auth.user; // Alias for backward compatibility
export const getToken = (state) => state.auth.token; // Alias for backward compatibility

// Selector for password reset status
export const selectPasswordResetStatus = (state) => state.auth.resetStatus;
export const { clearResetStatus, logout } = signupSlice.actions;
export default signupSlice.reducer;
