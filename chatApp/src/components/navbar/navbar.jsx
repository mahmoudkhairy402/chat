import React, { useMemo, useState } from "react";
import style from "./page.module.css";
import { Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getTheme, toggleTheme } from "../../redux/slices/systemModeSlice";
import { IoMoonOutline, IoSunnyOutline } from "react-icons/io5";
import {
  HiOutlineMenu,
  HiOutlineX,
  HiOutlineChat,
  HiOutlineHome,
  HiOutlineCog,
} from "react-icons/hi";
import { BiMessageRoundedDots } from "react-icons/bi";
import logoLight from "../../assets/logoLight.png";
import logoDark from "../../assets/logoDark.png";
import { getuser, logoutUser } from "../../Redux/slices/authSlice";

function Navbar() {
  const dispatch = useDispatch();
  const theme = useSelector(getTheme);
  const availableUser = useSelector(getuser);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const location = useLocation();
  const path = location.pathname;

  const handleLogout = () => {
    dispatch(logoutUser());
    setIsProfileDropdownOpen(false);
  };

  const toggleProfileDropdown = () => {
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
  };

  const toggletheme = () => {
    dispatch(toggleTheme());
  };

  const hide = useMemo(() => {
    if (
      path === "/accounting" ||
      path === "/verification" ||
      path === "/forgotPassword" ||
      path === "/reset"
    ) {
      return true;
    } else {
      return false;
    }
  }, [path]);

  return (
    <>
      {!hide && (
        <nav className={style.navbar}>
          <div className={style.navContainer}>
            {/* Logo */}
            <Link to="/" className={style.logoContainer}>
              <img
                src={theme === "light" ? logoLight : logoDark}
                alt="Logo"
                className={style.logo}
              />
            </Link>

            {/* Right Side Actions */}
            <div className={style.navActions}>
              {/* Theme Toggle */}
              <div className={style.themeToggle} onClick={toggletheme}>
                {theme === "light" ? (
                  <div className={style.moon}>
                    <IoMoonOutline size={22} color="var(--text-white)" />
                  </div>
                ) : (
                  <div className={style.sun}>
                    <IoSunnyOutline size={22} color="var(--text-white)" />
                  </div>
                )}
              </div>

              {/* User Profile Dropdown */}
              {availableUser?.success && availableUser?.user && (
                <div className={style.profileDropdown}>
                  <div
                    className={style.profileTrigger}
                    onClick={toggleProfileDropdown}
                  >
                    <img
                      src={availableUser?.user?.image}
                      alt={availableUser?.user?.username}
                      className={style.profileImage}
                    />
                    <span className={style.username}>
                      {availableUser?.user?.username}
                    </span>
                  </div>

                  {/* Dropdown Menu */}
                  {isProfileDropdownOpen && (
                    <div className={style.dropdownMenu}>
                      <div className={style.dropdownHeader}>
                        <img
                          src={availableUser?.user?.image}
                          alt={availableUser?.user?.username}
                          className={style.dropdownProfileImage}
                        />
                        <div className={style.dropdownUserInfo}>
                          <span className={style.dropdownUsername}>
                            {availableUser?.user?.username}
                          </span>
                          <span className={style.dropdownEmail}>
                            {availableUser?.user?.email}
                          </span>
                        </div>
                      </div>

                      <div className={style.dropdownDivider}></div>

                      <div className={style.dropdownActions}>
                        <Link
                          to="/profile/simple-edit"
                          className={style.dropdownItem}
                          onClick={() => setIsProfileDropdownOpen(false)}
                        >
                          <HiOutlineCog size={18} />
                          <span>Update Profile</span>
                        </Link>

                        <button
                          className={style.dropdownItem}
                          onClick={handleLogout}
                        >
                          <BiMessageRoundedDots size={18} />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Dropdown Overlay */}
          {isProfileDropdownOpen && (
            <div
              className={style.dropdownOverlay}
              onClick={() => setIsProfileDropdownOpen(false)}
            />
          )}
        </nav>
      )}
    </>
  );
}

export default Navbar;
