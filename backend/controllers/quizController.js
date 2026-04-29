import quizModel from '../models/quizModel.js';
import questionModel from '../models/questionModel.js';
import userQuizResultModel from '../models/userQuizResultModel.js';
import userModel from '../models/userModel.js';

export const createQuiz = async (req, res) => {
    try {
        const { title, description, topic, timeLimit, passingScore, classId } = req.body;
        
        if (!title || !description || !topic) {
            return res.status(400).json({ error: 'Title, description and topic are required' });
        }
        
        const quiz = await quizModel.create({
            title,
            description,
            topic,
            createdBy: req.user._id,
            timeLimit: timeLimit || 30,
            passingScore: passingScore || 60,
            classId: classId || null
        });
        
        res.status(201).json({ message: 'Quiz created successfully', quiz });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getAllQuizzes = async (req, res) => {
    try {
        const { topic, classId } = req.query;
        const filter = { isActive: true };
        
        if (topic) filter.topic = topic;
        if (classId) filter.classId = classId;
        
        // For students, only show quizzes from their classes or public quizzes
        if (req.user.role === 'student') {
            const user = await userModel.findById(req.user._id);
            const classIds = user.classes || [];
            filter.$or = [
                { classId: { $in: classIds } },
                { classId: null }
            ];
        } else if (req.user.role === 'teacher') {
            filter.createdBy = req.user._id;
        }
        
        const quizzes = await quizModel.find(filter)
            .populate('createdBy', 'name')
            .sort('-createdAt');
        
        // Get additional info for each quiz (question count, user's best score)
        const quizzesWithInfo = await Promise.all(quizzes.map(async (quiz) => {
            const questionCount = await questionModel.countDocuments({ quizId: quiz._id });
            let userBestScore = null;
            
            if (req.user.role === 'student') {
                const result = await userQuizResultModel.findOne({
                    quizId: quiz._id,
                    userId: req.user._id
                }).sort('-percentage');
                
                if (result) {
                    userBestScore = {
                        percentage: result.percentage,
                        passed: result.passed
                    };
                }
            }
            
            return {
                ...quiz.toObject(),
                questionCount,
                userBestScore
            };
        }));
        
        res.status(200).json(quizzesWithInfo);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getQuizById = async (req, res) => {
    try {
        const quiz = await quizModel.findById(req.params.id)
            .populate('createdBy', 'name');
        
        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' });
        }
        
        // Check permissions
        if (req.user.role === 'student' && quiz.classId) {
            const user = await userModel.findById(req.user._id);
            if (!user.classes || !user.classes.includes(quiz.classId)) {
                return res.status(403).json({ error: 'Access denied' });
            }
        } else if (req.user.role === 'teacher' && quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        const questionCount = await questionModel.countDocuments({ quizId: quiz._id });
        
        res.status(200).json({ ...quiz.toObject(), questionCount });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const updateQuiz = async (req, res) => {
    try {
        const quiz = await quizModel.findById(req.params.id);
        
        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' });
        }
        
        if (quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        const updatedQuiz = await quizModel.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        
        res.status(200).json({ message: 'Quiz updated successfully', quiz: updatedQuiz });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const deleteQuiz = async (req, res) => {
    try {
        const quiz = await quizModel.findById(req.params.id);
        
        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' });
        }
        
        if (quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        // Delete all questions and results for this quiz
        await questionModel.deleteMany({ quizId: quiz._id });
        await userQuizResultModel.deleteMany({ quizId: quiz._id });
        await quizModel.findByIdAndDelete(req.params.id);
        
        res.status(200).json({ message: 'Quiz deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getQuizWithQuestions = async (req, res) => {
    try {
        const quiz = await quizModel.findById(req.params.id);
        
        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' });
        }
        
        // Check if user has access
        if (req.user.role === 'student' && quiz.classId) {
            const user = await userModel.findById(req.user._id);
            if (!user.classes || !user.classes.includes(quiz.classId)) {
                return res.status(403).json({ error: 'Access denied' });
            }
        }
        
        // For students, hide correct answers
        let questions;
        if (req.user.role === 'student') {
            questions = await questionModel.find({ quizId: quiz._id })
                .select('-options.isCorrect -fillBlankAnswer');
        } else {
            questions = await questionModel.find({ quizId: quiz._id });
        }
        
        res.status(200).json({ quiz, questions });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const submitQuiz = async (req, res) => {
    try {
        const { answers, timeSpent } = req.body;
        const quiz = await quizModel.findById(req.params.id);
        
        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' });
        }
        
        const questions = await questionModel.find({ quizId: quiz._id });
        
        let totalPoints = 0;
        let earnedPoints = 0;
        const processedAnswers = [];
        
        for (const question of questions) {
            totalPoints += question.points;
            const userAnswer = answers[question._id];
            let isCorrect = false;
            let pointsEarned = 0;
            
            if (question.type === 'fill_blank') {
                isCorrect = userAnswer?.toLowerCase().trim() === question.fillBlankAnswer?.toLowerCase().trim();
            } else if (question.type === 'single' || question.type === 'true_false') {
                const correctOption = question.options.find(opt => opt.isCorrect);
                isCorrect = userAnswer === correctOption?.text;
            } else if (question.type === 'multiple') {
                const correctOptions = question.options.filter(opt => opt.isCorrect).map(opt => opt.text);
                const userAnswers = Array.isArray(userAnswer) ? userAnswer : [userAnswer];
                isCorrect = JSON.stringify(userAnswers.sort()) === JSON.stringify(correctOptions.sort());
            }
            
            if (isCorrect) {
                pointsEarned = question.points;
                earnedPoints += pointsEarned;
            }
            
            processedAnswers.push({
                questionId: question._id,
                userAnswer,
                isCorrect,
                pointsEarned
            });
        }
        
        const percentage = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;
        const passed = percentage >= quiz.passingScore;
        
        const result = await userQuizResultModel.create({
            userId: req.user._id,
            quizId: quiz._id,
            score: earnedPoints,
            percentage,
            passed,
            timeSpent: timeSpent || 0,
            answers: processedAnswers
        });
        
        // Update user's total points
        if (passed) {
            await userModel.findByIdAndUpdate(req.user._id, {
                $inc: { totalPoints: earnedPoints }
            });
        }
        
        res.status(200).json({
            message: 'Quiz submitted successfully',
            result: {
                score: earnedPoints,
                totalPoints,
                percentage,
                passed,
                answers: processedAnswers.map(a => ({
                    isCorrect: a.isCorrect,
                    pointsEarned: a.pointsEarned
                }))
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const toggleFavoriteQuiz = async (req, res) => {
    try {
        const quizId = req.params.id;
        const quiz = await quizModel.findById(quizId);
        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' });
        }

        const user = await userModel.findById(req.user._id);
        const isFavorited = user.favoriteQuizzes.some((fav) => fav.toString() === quizId);

        const updatedUser = await userModel.findByIdAndUpdate(
            req.user._id,
            isFavorited ? { $pull: { favoriteQuizzes: quizId } } : { $addToSet: { favoriteQuizzes: quizId } },
            { new: true }
        ).populate('favoriteQuizzes');

        res.status(200).json({
            message: isFavorited ? 'Quiz removed from favorites' : 'Quiz added to favorites',
            favoriteQuizzes: updatedUser.favoriteQuizzes
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getRecentQuizzes = async (req, res) => {
    try {
        const results = await userQuizResultModel.find({ userId: req.user._id })
            .populate('quizId')
            .sort('-completedAt')
            .limit(10);
        
        res.status(200).json(results);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getFavoriteQuizzes = async (req, res) => {
    try {
        const user = await userModel.findById(req.user._id)
            .populate('favoriteQuizzes');
        
        res.status(200).json(user.favoriteQuizzes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};