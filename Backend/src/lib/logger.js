const logger = (req, res, next) => {
  console.log("Request received");

  console.log(`${req.method}  ${req.protocol}://${req.get("host")}${req.url}`);
  next();
};

export default logger;
