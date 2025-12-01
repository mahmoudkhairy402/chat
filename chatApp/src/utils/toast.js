import { toast } from "react-toastify";

// Toast configuration
const toastConfig = {
  position: "top-right",
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
};

// Success Toast
export const showSuccessToast = (message) => {
  toast.success(message, {
    ...toastConfig,
    className: "toast-success",
  });
};

// Error Toast
export const showErrorToast = (message) => {
  toast.error(message, {
    ...toastConfig,
    className: "toast-error",
  });
};

// Info Toast
export const showInfoToast = (message) => {
  toast.info(message, {
    ...toastConfig,
    className: "toast-info",
  });
};

// Warning Toast
export const showWarningToast = (message) => {
  toast.warning(message, {
    ...toastConfig,
    className: "toast-warning",
  });
};

// Custom Toast with different duration
export const showCustomToast = (message, type = "info", duration = 3000) => {
  const customConfig = {
    ...toastConfig,
    autoClose: duration,
  };

  switch (type) {
    case "success":
      toast.success(message, customConfig);
      break;
    case "error":
      toast.error(message, customConfig);
      break;
    case "warning":
      toast.warning(message, customConfig);
      break;
    default:
      toast.info(message, customConfig);
  }
};
