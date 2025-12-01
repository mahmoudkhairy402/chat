import { Navigate, Route, Routes } from "react-router-dom";
import { Suspense, useEffect } from "react";
import "./App.css";
import Auth from "./pages/Auth/Auth";
import Chatting from "./pages/chatting/chatting";
// import EditProfile from "./pages/profile/edit/editProfile";
import EditProfile from "./pages/profile/edit/SimpleEditProfile";

import Navbar from "./components/navbar/navbar";
import Loading from "./components/loading/loading";
//!
import { useDispatch, useSelector } from "react-redux";
import {
  checkAuth,
  getuser,
  logout,
  logoutUser,
} from "./Redux/slices/authSlice";
import { getTheme } from "./redux/slices/systemModeSlice";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const PrivateRoute = ({ children }) => {
  const user = useSelector(getuser);
  return user?.success ? children : <Navigate to="/auth/login" />;
};

const PublicRoute = ({ children }) => {
  const user = useSelector(getuser);
  return user?.success ? <Navigate to="/" /> : children;
};

function App() {
  const dispatch = useDispatch();
  const availableUser = useSelector(getuser);
  const theme = useSelector(getTheme);

  theme == "dark"
    ? document.body.classList.add("dark")
    : document.body.classList.remove("dark");

  // Check token on app load
  useEffect(() => {
    dispatch(checkAuth());
    // if (!availableUser?.success) {
    //   dispatch(logoutUser());
    // }
  }, []);

  return (
    <>
      <Navbar />
      <Suspense
        fallback={
          <div className="w-100 d-flex justify-content-center align-items-center">
            <Loading />
          </div>
        }
      >
        <Routes>
          {/* Protected Routes */}
          {["/", "/chat"].map((path) => (
            <Route
              key={path}
              path={path}
              element={
                <PrivateRoute>
                  <Chatting />
                </PrivateRoute>
              }
            />
          ))}
          {/* <Route
            path="/profile/edit/"
            element={
              <PrivateRoute>
                <EditProfile />
              </PrivateRoute>
            }
          /> */}
          <Route
            path="/profile/simple-edit"
            element={
              <PrivateRoute>
                <EditProfile />
              </PrivateRoute>
            }
          />

          {/* Public Auth Routes */}
          <Route
            path="/auth/*"
            element={
              <PublicRoute>
                <Auth />
              </PublicRoute>
            }
          />

          <Route path="*" element={<Navigate to={"/"} />} />
        </Routes>
      </Suspense>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={theme === "dark" ? "dark" : "light"}
      />
    </>
  );
}

export default App;
