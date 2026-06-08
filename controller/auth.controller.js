// You now have:

// 1. User schema
// 2. Password hashing before save
// 3. comparePassword method for login

// Now after login succeeds, backend must give the user a token.

// That token is called a JWT.

// After user logs in successfully, frontend needs proof that this user is logged in.

// So backend sends a token:

// Login success
//    ↓
// Backend creates JWT
//    ↓
// Frontend stores JWT
//    ↓
// Frontend sends JWT in future requests

// Example:

// Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

// Then protected routes can check:

// Does this token belong to a valid user?

import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import User from "../models/user.model.js";

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password,role } = req.body;

  const user = await User.create({
    name,
    email,
    password,
    role
  });


  const token = signToken(user._id);

  res.status(201).json({
    success: true,
    token,
    data: {
      user,
    },
  });
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError("Please provide email and password", 400));
  }
  //const user = await User.findOne({ email }).select("+password");

  const user = await User.findOne({ email }).select("+password");

  // It only fetches/reads the user from MongoDB and includes the password field in the result.

  // Because in your schema you wrote:

  // password: {
  //   type: String,
  //   select: false,
  // }

  // That means password is normally hidden when you query a user.

  // Example without .select("+password"):

  // const user = await User.findOne({ email });

  // You get:

  // {
  //   name: "Rahul",
  //   email: "rahul@gmail.com",
  //   role: "user"
  // }

  // No password.

  // But during login, you need the hashed password to compare:

  // const isPasswordCorrect = await user.comparePassword(password);

  // So you explicitly ask Mongoose:

  // .select("+password")

  // Meaning:

  // For this query only, also include the password field.

  // Then you get:

  // {
  //   name: "Rahul",
  //   email: "rahul@gmail.com",
  //   password: "$2a$12$hashedPassword...",
  //   role: "user"
  // }

  // Important: it fetches the hashed password, not the original password.

  // So:

  // User.findOne({ email }).select("+password")

  // means:

  // Find user by email and include password in the returned user object for comparision
  const userp = await User.findOne({ email }).select("+password");

  if (!userp) {
    return next(new AppError("invalid password ", 401));
  }

  const isPasswordCorrect = await user.comparePassword(password);

  //Ask this particular user document:
  // Does the entered password match your stored hashed password?
  // user                 = particular user document from database
  // user.comparePassword = method attached to that user document
  // this.password        = that user's stored hashed password

  if (!isPasswordCorrect) {
    return next (new AppError("Invalid email or password ",401))
  }

  const token=signToken(user._id);
//   register/login gives token because token is the proof of login for future requests.

  res.status(200).json({
    success:true,
    token,
    data:{
        user
    }
  })
});


export const getMe=asyncHandler(async (req, res,next)=>{
    res.status(200).json({
        success:true,
        data:{
            user:req.user,
        }
    })
})
