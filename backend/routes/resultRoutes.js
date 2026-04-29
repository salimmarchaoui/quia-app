import express from 'express';
import {
    getUserResults,
    getQuizResults,
    getResultById,
    getLeaderboard,
    getFailedQuestions,
    getStatistics,
    getQuizAnalytics
} from '../controllers/resultController.js';
import isAuthenticated from '../middleware/isAuthenticated.js';
import { isTeacher } from '../middleware/roleCheck.js';

const router = express.Router();

// Routes pour tous les utilisateurs authentifiés
router.get('/my-results', isAuthenticated, getUserResults);
router.get('/leaderboard', isAuthenticated, getLeaderboard);
router.get('/statistics', isAuthenticated, getStatistics);
router.get('/failed-questions', isAuthenticated, getFailedQuestions);
router.get('/:id', isAuthenticated, getResultById);

// Routes pour les enseignants (analytics)
router.get('/quiz/:quizId', isAuthenticated, getQuizResults);
router.get('/quiz/:quizId/analytics', isAuthenticated, isTeacher, getQuizAnalytics);

export default router;