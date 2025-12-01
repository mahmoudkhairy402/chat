const notFoundHandler = (req, res, next) => {
  res.status(404);
  const error = new Error(`not found - ${req.originalUrl}`);
  next(error);
};

export default notFoundHandler;
