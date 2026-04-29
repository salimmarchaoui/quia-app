/**
 * Middleware to check if user has required role(s)
 * @param {...string} roles - Allowed roles (e.g., 'teacher', 'admin')
 * @returns {Function} Express middleware
 */
export const requireRole = (...roles) => {
    return (req, res, next) => {
        // Check if user is authenticated
        if (!req.user) {
            return res.status(401).json({ error: 'Non authentifié' });
        }
        
        // Check if user has required role
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                error: `Accès refusé. Rôle requis: ${roles.join(' ou ')}. Votre rôle: ${req.user.role}` 
            });
        }
        
        next();
    };
};

// Pre-defined role checkers for common use cases
export const isTeacher = requireRole('teacher', 'admin');
export const isStudent = requireRole('student');
export const isAdmin = requireRole('admin');
export const isTeacherOrAdmin = requireRole('teacher', 'admin');

/**
 * Check if user owns a resource or has admin role
 * @param {Function} getResourceOwnerId - Function that returns the owner ID of the resource
 * @returns {Function} Express middleware
 */
export const isOwnerOrAdmin = (getResourceOwnerId) => {
    return async (req, res, next) => {
        try {
            if (req.user.role === 'admin') {
                return next();
            }
            
            const ownerId = await getResourceOwnerId(req);
            if (ownerId && ownerId.toString() === req.user._id.toString()) {
                return next();
            }
            
            return res.status(403).json({ error: 'Accès refusé. Vous n\'êtes pas le propriétaire de cette ressource.' });
        } catch (err) {
            return res.status(500).json({ error: 'Erreur lors de la vérification des permissions.' });
        }
    };
};

/**
 * Check if user is a teacher of the class
 * @returns {Function} Express middleware
 */
export const isClassTeacher = () => {
    return async (req, res, next) => {
        try {
            const classId = req.params.classId || req.params.id;
            const classObj = await import('../models/classModel.js').then(m => m.default.findById(classId));
            
            if (!classObj) {
                return res.status(404).json({ error: 'Classe non trouvée.' });
            }
            
            if (classObj.teacherId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
                return res.status(403).json({ error: 'Accès refusé. Vous n\'êtes pas le professeur de cette classe.' });
            }
            
            req.class = classObj;
            next();
        } catch (err) {
            return res.status(500).json({ error: 'Erreur lors de la vérification de la classe.' });
        }
    };
};

/**
 * Check if user is a student in the class
 * @returns {Function} Express middleware
 */
export const isClassStudent = () => {
    return async (req, res, next) => {
        try {
            const classId = req.params.classId || req.params.id;
            const classObj = await import('../models/classModel.js').then(m => m.default.findById(classId));
            
            if (!classObj) {
                return res.status(404).json({ error: 'Classe non trouvée.' });
            }
            
            const isStudent = classObj.students.some(s => s.toString() === req.user._id.toString());
            
            if (!isStudent && classObj.teacherId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
                return res.status(403).json({ error: 'Accès refusé. Vous n\'êtes pas membre de cette classe.' });
            }
            
            req.class = classObj;
            next();
        } catch (err) {
            return res.status(500).json({ error: 'Erreur lors de la vérification de la classe.' });
        }
    };
};