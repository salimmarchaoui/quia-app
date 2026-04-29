import express from 'express';
import { signup, login, logout, getUsers, getProfile, updateProfile } from '../controllers/authController.js';
import isAuthenticated from '../middleware/isAuthenticated.js';
import { validate, signupValidation } from '../middleware/validation.js';

const router = express.Router();

router.post('/signup', validate(signupValidation), signup);
router.post('/login', login);
router.post('/logout', isAuthenticated, logout);
router.get('/users', isAuthenticated, getUsers);
router.get('/profile', isAuthenticated, getProfile);
router.put('/profile', isAuthenticated, updateProfile);

export default router;