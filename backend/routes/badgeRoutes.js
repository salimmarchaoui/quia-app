import express from 'express';
import {
    getAllBadges,
    getUserBadges,
    getBadgeById,
    createBadge,
    updateBadge,
    deleteBadge,
    checkAndAwardBadges
} from '../controllers/badgeController.js';
import isAuthenticated from '../middleware/isAuthenticated.js';
import { isAdmin, isTeacher } from '../middleware/roleCheck.js';

const router = express.Router();

// Routes pour tous les utilisateurs authentifiés
router.get('/', isAuthenticated, getAllBadges);
router.get('/my-badges', isAuthenticated, getUserBadges);
router.get('/:id', isAuthenticated, getBadgeById);
router.post('/check', isAuthenticated, checkAndAwardBadges);

// Routes pour les admins uniquement (création des badges)
router.post('/', isAuthenticated, isAdmin, createBadge);
router.put('/:id', isAuthenticated, isAdmin, updateBadge);
router.delete('/:id', isAuthenticated, isAdmin, deleteBadge);

export default router;