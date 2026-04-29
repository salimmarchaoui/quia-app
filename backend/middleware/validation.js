import { body, param, query, validationResult } from 'express-validator';

/**
 * Middleware to validate request and return errors if any
 * @param {Array} validations - Array of express-validator validations
 * @returns {Function} Express middleware
 */
export const validate = (validations) => {
    return async (req, res, next) => {
        // Execute all validations
        await Promise.all(validations.map(validation => validation.run(req)));
        
        // Check for errors
        const errors = validationResult(req);
        if (errors.isEmpty()) {
            return next();
        }
        
        // Format errors for response
        const formattedErrors = errors.array().map(err => ({
            field: err.param,
            message: err.msg
        }));
        
        res.status(400).json({ 
            error: 'Validation échouée', 
            details: formattedErrors 
        });
    };
};

// ============ USER VALIDATIONS ============

export const signupValidation = [
    body('name')
        .trim()
        .notEmpty().withMessage('Le nom est requis')
        .isLength({ min: 2, max: 50 }).withMessage('Le nom doit contenir entre 2 et 50 caractères')
        .matches(/^[a-zA-ZÀ-ÿ\s'-]+$/).withMessage('Le nom ne peut contenir que des lettres, espaces, apostrophes et tirets'),
    
    body('email')
        .trim()
        .notEmpty().withMessage('L\'email est requis')
        .isEmail().withMessage('Format d\'email invalide')
        .normalizeEmail()
        .isLength({ max: 100 }).withMessage('L\'email ne peut pas dépasser 100 caractères'),
    
    body('password')
        .notEmpty().withMessage('Le mot de passe est requis')
        .isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères')
        .matches(/^(?=.*[A-Za-z])(?=.*\d)/).withMessage('Le mot de passe doit contenir au moins une lettre et un chiffre'),
    
    body('role')
        .optional()
        .isIn(['student', 'teacher']).withMessage('Le rôle doit être "student" ou "teacher"')
];

export const loginValidation = [
    body('email')
        .trim()
        .notEmpty().withMessage('L\'email est requis')
        .isEmail().withMessage('Format d\'email invalide')
        .normalizeEmail(),
    
    body('password')
        .notEmpty().withMessage('Le mot de passe est requis')
];

export const updateProfileValidation = [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 }).withMessage('Le nom doit contenir entre 2 et 50 caractères')
        .matches(/^[a-zA-ZÀ-ÿ\s'-]+$/).withMessage('Le nom ne peut contenir que des lettres, espaces, apostrophes et tirets'),
    
    body('favoriteQuizzes')
        .optional()
        .isArray().withMessage('Les quizzes favoris doivent être un tableau'),
    
    body('favoriteQuizzes.*')
        .optional()
        .isMongoId().withMessage('ID de quiz invalide')
];

// ============ QUIZ VALIDATIONS ============

export const quizValidation = [
    body('title')
        .trim()
        .notEmpty().withMessage('Le titre est requis')
        .isLength({ min: 3, max: 100 }).withMessage('Le titre doit contenir entre 3 et 100 caractères')
        .escape(),
    
    body('description')
        .trim()
        .notEmpty().withMessage('La description est requise')
        .isLength({ min: 10, max: 500 }).withMessage('La description doit contenir entre 10 et 500 caractères')
        .escape(),
    
    body('topic')
        .trim()
        .notEmpty().withMessage('Le sujet est requis')
        .isLength({ min: 2, max: 50 }).withMessage('Le sujet doit contenir entre 2 et 50 caractères')
        .escape(),
    
    body('timeLimit')
        .optional()
        .isInt({ min: 1, max: 180 }).withMessage('La limite de temps doit être entre 1 et 180 minutes'),
    
    body('passingScore')
        .optional()
        .isInt({ min: 0, max: 100 }).withMessage('Le score de réussite doit être entre 0 et 100%'),
    
    body('classId')
        .optional()
        .isMongoId().withMessage('ID de classe invalide')
];

export const quizUpdateValidation = [
    body('title')
        .optional()
        .trim()
        .isLength({ min: 3, max: 100 }).withMessage('Le titre doit contenir entre 3 et 100 caractères')
        .escape(),
    
    body('description')
        .optional()
        .trim()
        .isLength({ min: 10, max: 500 }).withMessage('La description doit contenir entre 10 et 500 caractères')
        .escape(),
    
    body('topic')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 }).withMessage('Le sujet doit contenir entre 2 et 50 caractères')
        .escape(),
    
    body('timeLimit')
        .optional()
        .isInt({ min: 1, max: 180 }).withMessage('La limite de temps doit être entre 1 et 180 minutes'),
    
    body('passingScore')
        .optional()
        .isInt({ min: 0, max: 100 }).withMessage('Le score de réussite doit être entre 0 et 100%'),
    
    body('isActive')
        .optional()
        .isBoolean().withMessage('isActive doit être un booléen')
];

// ============ QUESTION VALIDATIONS ============

export const questionValidation = [
    body('text')
        .trim()
        .notEmpty().withMessage('Le texte de la question est requis')
        .isLength({ min: 5, max: 500 }).withMessage('La question doit contenir entre 5 et 500 caractères')
        .escape(),
    
    body('type')
        .notEmpty().withMessage('Le type de question est requis')
        .isIn(['single', 'multiple', 'fill_blank', 'true_false']).withMessage('Type de question invalide'),
    
    body('options')
        .custom((options, { req }) => {
            const type = req.body.type;
            if (type !== 'fill_blank' && (!options || options.length < 2)) {
                throw new Error('Au moins 2 options sont requises pour ce type de question');
            }
            if (type === 'true_false' && options.length !== 2) {
                throw new Error('Le type true/false doit avoir exactement 2 options');
            }
            return true;
        }),
    
    body('options.*.text')
        .optional()
        .trim()
        .notEmpty().withMessage('Le texte de l\'option ne peut pas être vide')
        .escape(),
    
    body('fillBlankAnswer')
        .optional()
        .trim()
        .custom((value, { req }) => {
            if (req.body.type === 'fill_blank' && (!value || value.trim() === '')) {
                throw new Error('La réponse pour une question à trou est requise');
            }
            return true;
        }),
    
    body('difficulty')
        .optional()
        .isInt({ min: 1, max: 5 }).withMessage('La difficulté doit être entre 1 et 5'),
    
    body('points')
        .optional()
        .isInt({ min: 1, max: 100 }).withMessage('Les points doivent être entre 1 et 100'),
    
    body('explanation')
        .optional()
        .trim()
        .isLength({ max: 500 }).withMessage('L\'explication ne peut pas dépasser 500 caractères')
        .escape()
];

export const questionUpdateValidation = [
    body('text')
        .optional()
        .trim()
        .isLength({ min: 5, max: 500 }).withMessage('La question doit contenir entre 5 et 500 caractères')
        .escape(),
    
    body('difficulty')
        .optional()
        .isInt({ min: 1, max: 5 }).withMessage('La difficulté doit être entre 1 et 5'),
    
    body('points')
        .optional()
        .isInt({ min: 1, max: 100 }).withMessage('Les points doivent être entre 1 et 100'),
    
    body('explanation')
        .optional()
        .trim()
        .isLength({ max: 500 }).withMessage('L\'explication ne peut pas dépasser 500 caractères')
        .escape()
];

// ============ CLASS VALIDATIONS ============

export const classValidation = [
    body('name')
        .trim()
        .notEmpty().withMessage('Le nom de la classe est requis')
        .isLength({ min: 2, max: 50 }).withMessage('Le nom doit contenir entre 2 et 50 caractères')
        .escape()
];

export const joinClassValidation = [
    body('accessCode')
        .trim()
        .notEmpty().withMessage('Le code d\'accès est requis')
        .isLength({ min: 6, max: 6 }).withMessage('Le code d\'accès doit contenir exactement 6 caractères')
        .toUpperCase()
];

// ============ QUIZ SUBMISSION VALIDATION ============

export const quizSubmissionValidation = [
    body('answers')
        .isObject().withMessage('Les réponses doivent être un objet'),
    
    body('timeSpent')
        .optional()
        .isInt({ min: 0 }).withMessage('Le temps doit être un nombre positif')
];

// ============ PARAMETER VALIDATIONS ============

export const idParamValidation = [
    param('id')
        .isMongoId().withMessage('ID invalide')
];

export const quizIdParamValidation = [
    param('quizId')
        .isMongoId().withMessage('ID de quiz invalide')
];

export const classIdParamValidation = [
    param('classId')
        .isMongoId().withMessage('ID de classe invalide')
];

// ============ QUERY VALIDATIONS ============

export const paginationValidation = [
    query('page')
        .optional()
        .isInt({ min: 1 }).withMessage('La page doit être un nombre positif')
        .toInt(),
    
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 }).withMessage('La limite doit être entre 1 et 100')
        .toInt()
];

// ============ SANITIZATION MIDDLEWARE ============

/**
 * Middleware to sanitize all string inputs (prevent XSS)
 */
export const sanitizeInput = (req, res, next) => {
    const sanitize = (obj) => {
        if (typeof obj === 'string') {
            return obj
                .replace(/[<>]/g, '') // Remove < and >
                .trim();
        }
        if (typeof obj === 'object' && obj !== null) {
            Object.keys(obj).forEach(key => {
                obj[key] = sanitize(obj[key]);
            });
        }
        return obj;
    };
    
    req.body = sanitize(req.body);
    req.query = sanitize(req.query);
    req.params = sanitize(req.params);
    
    next();
};

/**
 * Rate limiting configuration (to be used with express-rate-limit)
 */
export const rateLimitConfig = {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: { error: 'Trop de requêtes, veuillez réessayer plus tard.' },
    standardHeaders: true,
    legacyHeaders: false
};

export const strictRateLimitConfig = {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5, // limit each IP to 5 requests per hour
    message: { error: 'Trop de tentatives, veuillez réessayer dans une heure.' }
};