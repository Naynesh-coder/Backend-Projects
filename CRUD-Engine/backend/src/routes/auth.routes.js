import { Router } from 'express';
import { registerValidator, loginValidator } from '../validators/auth.validator.js';
import { register, login, refresh, logout, getMe } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();


router.post("/register", registerValidator, register);

router.post("/login", loginValidator, login);

router.get("/refresh", refresh);

router.get("/logout", authenticate, logout);

router.get("/me", authenticate, getMe);


export default router;