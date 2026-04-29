import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';
import 'dotenv/config';

export const signup = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        
        // Input validation
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }
        
        // Check if user exists
        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create user
        const user = await userModel.create({ 
            name, 
            email, 
            password: hashedPassword,
            role: role || 'student'
        });
        
        // Generate token
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.SECRET_KEY,
            { expiresIn: '24h' }
        );
        
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000
        });
        
        res.status(201).json({ 
            message: 'User created successfully', 
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
            token 
        });
        
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }

        const user = await userModel.findOne({ email });
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });
        
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.SECRET_KEY,
            { expiresIn: '24h' }
        );
        
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000
        });
        
        res.json({ 
            message: `Welcome back ${user.name}`, 
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
            token 
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const logout = async (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
};

export const getUsers = async (req, res) => {
    try {
        const users = await userModel.find().select('-password');
        res.status(200).json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.user._id)
            .select('-password')
            .populate('favoriteQuizzes')
            .populate('badges');
        
        res.status(200).json({
            message: 'User profile',
            user
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { name, favoriteQuizzes } = req.body;
        const updates = {};
        
        if (name) updates.name = name;
        if (favoriteQuizzes) updates.favoriteQuizzes = favoriteQuizzes;
        
        const user = await userModel.findByIdAndUpdate(
            req.user._id,
            updates,
            { new: true }
        ).select('-password');
        
        res.status(200).json({ message: 'Profile updated', user });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const addFavoriteQuiz = async (req, res) => {
    try {
        const { quizId } = req.body;
        
        const user = await userModel.findByIdAndUpdate(
            req.user._id,
            { $addToSet: { favoriteQuizzes: quizId } },
            { new: true }
        ).populate('favoriteQuizzes');
        
        res.status(200).json({ message: 'Quiz added to favorites', favorites: user.favoriteQuizzes });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const removeFavoriteQuiz = async (req, res) => {
    try {
        const { quizId } = req.body;
        
        const user = await userModel.findByIdAndUpdate(
            req.user._id,
            { $pull: { favoriteQuizzes: quizId } },
            { new: true }
        ).populate('favoriteQuizzes');
        
        res.status(200).json({ message: 'Quiz removed from favorites', favorites: user.favoriteQuizzes });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};