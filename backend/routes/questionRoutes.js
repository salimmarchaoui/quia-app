import express from 'express';
import {
    createQuestion,
    getQuestionsByQuiz,
    getQuestionById,
    updateQuestion,
    deleteQuestion,
    bulkCreateQuestions
} from '../controllers/questionController.js';
import isAuthenticated from '../middleware/isAuthenticated.js';
import { isTeacher } from '../middleware/roleCheck.js';
import { validate, questionValidation } from '../middleware/validation.js';

const router = express.Router();

// Routes pour récupérer les questions
router.get('/quiz/:quizId', isAuthenticated, getQuestionsByQuiz);
router.get('/:id', isAuthenticated, getQuestionById);

// Routes pour les enseignants (CRUD complet)
router.post('/quiz/:quizId', isAuthenticated, isTeacher, validate(questionValidation), createQuestion);
router.post('/quiz/:quizId/bulk', isAuthenticated, isTeacher, bulkCreateQuestions);
router.put('/:id', isAuthenticated, isTeacher, updateQuestion);
router.delete('/:id', isAuthenticated, isTeacher, deleteQuestion);

export default router;