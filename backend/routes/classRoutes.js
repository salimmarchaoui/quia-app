import express from 'express';
import {
    createClass,
    getMyClasses,
    getClassById,
    updateClass,
    deleteClass,
    joinClass,
    getClassStudents,
    removeStudentFromClass,
    getClassQuizzes,
    generateNewAccessCode
} from '../controllers/classController.js';
import isAuthenticated from '../middleware/isAuthenticated.js';
import { isTeacher, isStudent } from '../middleware/roleCheck.js';

const router = express.Router();

// Routes pour tous les utilisateurs authentifiés
router.get('/', isAuthenticated, getMyClasses);
router.get('/:id', isAuthenticated, getClassById);

// Routes pour les étudiants
router.post('/join', isAuthenticated, isStudent, joinClass);

// Routes pour les enseignants
router.post('/', isAuthenticated, isTeacher, createClass);
router.put('/:id', isAuthenticated, isTeacher, updateClass);
router.delete('/:id', isAuthenticated, isTeacher, deleteClass);
router.get('/:id/students', isAuthenticated, isTeacher, getClassStudents);
router.delete('/:id/students/:studentId', isAuthenticated, isTeacher, removeStudentFromClass);
router.get('/:id/quizzes', isAuthenticated, getClassQuizzes);
router.post('/:id/generate-code', isAuthenticated, isTeacher, generateNewAccessCode);

export default router;