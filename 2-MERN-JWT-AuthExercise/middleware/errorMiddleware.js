
const errorMiddleware = (err, req, res, next) => {
  console.error(err.message);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let errors;

  // Mongoose validation error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";

    errors = Object.values(err.errors).map(
      (error) => error.message
    );
  }

  // Duplicate email
  else if (err.code === 11000) {
    statusCode = 409;
    message = "Email already exists";
  }

  // Invalid ObjectId
  else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid user id";
  }

  // JWT errors
  else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired, please login again";
  }

  else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  }

  // Unknown error
  else if (!err.statusCode) {
    statusCode = 500;
    message = "Internal server error";
  }

  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  res.status(statusCode).json(response);
};

module.exports = errorMiddleware;
