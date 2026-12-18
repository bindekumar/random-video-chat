
import jwt from "jsonwebtoken";
import { connectToDatabase } from "@/infrastructure/database/connection";
import User from "@/features/auth/models/User.model";

export class AuthServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "AuthServiceError";
  }
}

export async function loginUser(email: string, password: string) {
  await connectToDatabase();

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
  });

  if (!user) {
    throw new AuthServiceError("Invalid email or password.", 401);
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    throw new AuthServiceError("Invalid email or password.", 401);
  }

  const JWT_SECRET = process.env.JWT_SECRET;

  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  const token = jwt.sign(
    { id: user._id.toString() },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  return {
    success: true,
    token,
    user: {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
    },
  };
}

export async function registerUser(
  username: string,
  email: string,
  password: string
) {
  await connectToDatabase();

  if (!username || !email || !password) {
    throw new AuthServiceError("All fields are required.", 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim();

  const existingUser = await User.findOne({
    $or: [
      { email: normalizedEmail },
      { username: normalizedUsername },
    ],
  });

  if (existingUser) {
    throw new AuthServiceError("User already exists.", 409);
  }

  const user = await User.create({
    username: normalizedUsername,
    email: normalizedEmail,
    password,
  });

  return {
    success: true,
    message: "Registration successful.",
    user: {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
    },
  };
}
