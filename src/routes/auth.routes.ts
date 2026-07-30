import { Router } from "express";
import { registerUser, signInUser } from "../services/auth.service.js";

export const authRouter = Router();

authRouter.post("/register", async (req, res, next) => {
  try {
    const result = await registerUser(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.post("/sign-in", async (req, res, next) => {
  try {
    const result = await signInUser(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
