import { configureStore } from "@reduxjs/toolkit";
import authSlice from "./slices/authSlice";
import themeSlice from "../redux/slices/systemModeSlice";
import userReducer from "./slices/userSLice";
import chatSlice from "./slices/chatSlice";

const store = configureStore({
  reducer: {
    auth: authSlice,
    theme: themeSlice,
    user: userReducer,
    chat: chatSlice,
  },
});

export default store;
