import express from 'express';
import {
    createQuiz,
    getAllQuizzes,
    getQuizById,
    updateQuiz,
    deleteQuiz,
    getQuizWithQuestions,
    submitQuiz,
    getRecentQuizzes,
    getFavoriteQuizzes,
    toggleFavoriteQuiz
} from '../controllers/quizController.js';
import isAuthenticated from '../middleware/isAuthenticated.js';
import { isTeacher, isStudent } from '../middleware/roleCheck.js';
import { validate, quizValidation } from '../middleware/validation.js';

const router = express.Router();

// Routes accessibles par tous les utilisateurs authentifiés
router.get('/', isAuthenticated, getAllQuizzes);
router.get('/recent', isAuthenticated, getRecentQuizzes);
router.get('/favorites', isAuthenticated, getFavoriteQuizzes);
router.get('/:id', isAuthenticated, getQuizById);
router.get('/:id/questions', isAuthenticated, getQuizWithQuestions);

// Routes pour les étudiants
router.post('/:id/submit', isAuthenticated, isStudent, submitQuiz);
router.post('/:id/favorite', isAuthenticated, isStudent, toggleFavoriteQuiz);

// Routes pour les enseignants et admins
router.post('/', isAuthenticated, isTeacher, validate(quizValidation), createQuiz);
router.put('/:id', isAuthenticated, isTeacher, updateQuiz);
router.delete('/:id', isAuthenticated, isTeacher, deleteQuiz);

export default router;