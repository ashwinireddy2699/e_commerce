// You created JWT during login:

// const token = signToken(user._id);

// Now frontend will send that token on protected requests:

// Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

// The backend needs to check:

// 1. Did user send token?
// 2. Is token valid?
// 3. Which user does this token belong to?
// 4. Is that user still present in DB?
// 5. If valid, allow request to continue.

// That checking happens in protect.

// What this middleware does

// This part reads token from request headers:

// req.headers.authorization

// If header is:

// Bearer abc123token

// then:

// token = req.headers.authorization.split(" ")[1];

// extracts:

// abc123token

// Then this verifies the token:

// const decoded = jwt.verify(token, process.env.JWT_SECRET);

// If valid, decoded gives back the payload:

// {
//   id: "user_mongodb_id",
//   iat: 123456789,
//   exp: 123456789
// }

// Then this finds the actual user:

// const currentUser = await User.findById(decoded.id);

// Finally:

// req.user = currentUser;

// attaches the logged-in user to the request, so the next controller can use it.

// Use protect in routes
// import express from "express";
// import { protect } from "../middleware/auth.middleware.js";
// import { getMe } from "../controllers/auth.controller.js";

// const router = express.Router();

// router.get("/me", protect, getMe);

// export default router;

// Flow:

// GET /me
//    ↓
// protect checks JWT
//    ↓
// if valid, req.user = logged-in user
//    ↓
// getMe controller runs

// Next after this is admin middleware, which checks req.user.role === "admin".

import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const protect = asyncHandler(async (req, res, next) => {
  let token;
  console.log(req.headers.authorization);
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return next(new AppError("you are not logged in", 401));
  }

  const decode = jwt.verify(token, process.env.JWT_SECRET);
  //     If valid, decoded gives back the payload:

  // {
  //   id: "user_mongodb_id",
  //   iat: 123456789,
  //   exp: 123456789
  // }
  const currentUser = await User.findById(decode.id);

  if (!currentUser) {
    return next(
      new AppError("user belonging to this token no longer exits in db", 401),
    );
  }

  //     This error comes when the JWT token is valid, but the user inside that token no longer exists in your database.

  // Example flow:

  // 1. Rahul logs in
  // 2. Backend creates token with Rahul's user id
  // 3. Frontend stores token
  // 4. Later, Rahul's account is deleted from MongoDB
  // 5. Frontend still sends old token
  // 6. Backend verifies token successfully
  // 7. Backend searches User.findById(decoded.id)
  // 8. No user found
  // 9. This error comes

  // So this line:

  // const currentUser = await User.findById(decoded.id);

  // tries to find the user whose id is inside the token.

  // If MongoDB returns:

  // null

  // then this runs:

  // if (!currentUser) {
  //   return next(
  //     new AppError("User belonging to this token no longer exists", 401)
  //   );
  // }

  // Meaning:

  // Token is real, but the user account is gone.
  // So do not allow access.

  // One small correction in your code:

  // User.findByID(decoded.id)

  // should be:

  // User.findById(decoded.id)

  // Lowercase d in Id.

  // This can happen when an admin deletes the user, the user deletes their own account, or the database was reset but the frontend still has an old token.

  req.user = currentUser;

  next();
});

// POST /products
//    ↓
// protect
//    ↓
// JWT valid?
//    ↓
// Find user
//    ↓
// req.user = currentUser
//    ↓
// restrictTo("admin")
//    ↓
// Is req.user.role admin?
//    ↓
// Yes → createProduct
// No → 403 error

// This middleware checks whether the logged-in user has the allowed role.

// Line 1
// export const restrictTo = (...roles) => {

// This creates a function named restrictTo.

// The ...roles is called the rest parameter.

// It collects all values passed into restrictTo() and puts them into an array.

// Example:

// restrictTo("admin")

// Then:

// roles = ["admin"]

// Example:

// restrictTo("admin", "manager")

// Then:

// roles = ["admin", "manager"]

// That is why roles is “spreaded” here.

// Tiny correction: in function parameters, ...roles is technically called rest, not spread.

// const restrictTo = (...roles) => {}

// means:

// Collect all arguments into an array called roles.
// Why use ...roles?

// Because this middleware becomes flexible.

// You can allow only admin:

// restrictTo("admin")

// You can allow admin and manager:

// restrictTo("admin", "manager")

// You can allow user and admin:

// restrictTo("user", "admin")

// Without ...roles, you would only handle one role:

// const restrictTo = (role) => {}

// Then this would not be easy:

// restrictTo("admin", "manager")

// So ...roles lets you pass multiple allowed roles.

// Line 2
// return (req, res, next) => {

// This returns the actual Express middleware function.

// Why return another function?

// Because when you write:

// router.delete("/:id", protect, restrictTo("admin"), deleteProduct);

// this part runs first:

// restrictTo("admin")

// It returns:

// (req, res, next) => {
//   // role checking logic
// }

// Express uses that returned function as middleware.

// So:

// restrictTo("admin")

// becomes:

// (req, res, next) => { ... }
// Line 3
// if (!roles.includes(req.user.role)) {

// This checks:

// Is the current user’s role inside the allowed roles list?

// Example:

// roles = ["admin"]
// req.user.role = "user"

// Then:

// roles.includes("user")

// is:

// false

// So:

// !false

// becomes:

// true

// That means the user is not allowed.

// Another example:

// roles = ["admin", "manager"]
// req.user.role = "manager"

// Then:

// roles.includes("manager")

// is:

// true

// So user is allowed.

// Important: req.user comes from protect.

// That is why this route order matters:

// router.delete("/:id", protect, restrictTo("admin"), deleteProduct);

// protect first creates:

// req.user = currentUser;

// Then restrictTo can read:

// req.user.role
// Lines 4–6
// return next(
//   new AppError("You do not have permission to perform this action", 403)
// );

// If the user’s role is not allowed, we create an error.

// 403 means:

// You are logged in, but you do not have permission.

// Difference:

// 401 = not logged in
// 403 = logged in, but not allowed

// Example:

// Normal user tries to delete product
// ↓
// User is logged in
// ↓
// But role is "user", not "admin"
// ↓
// Send 403 Forbidden
// Final line
// next();

// If the role is allowed, continue to the next function.

// Example route:

// router.delete("/:id", protect, restrictTo("admin"), deleteProduct);

// Flow:

// protect
// ↓
// restrictTo("admin")
// ↓
// deleteProduct

// If allowed, next() sends request to deleteProduct.

// Full example

// Route:

// router.post("/products", protect, restrictTo("admin"), createProduct);

// Case 1:

// req.user.role = "user"
// roles = ["admin"]

// Result:

// Not allowed → 403 error

// Case 2:

// req.user.role = "admin"
// roles = ["admin"]

// Result:

// Allowed → next() → createProduct runs

// So the main idea:

// restrictTo("admin") means only admin can continue.
// restrictTo("admin", "manager") means admin or manager can continue.

export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      console.log("Allowed roles:", roles);
      console.log("Logged in user:", req.user);
      console.log("Logged in user role:", req.user.role);
      return next(
        new AppError("you do not have permission to perform this action", 403),
      );
    }
    next();
  };
};
