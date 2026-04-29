import userQuizResultModel from '../models/userQuizResultModel.js';
import quizModel from '../models/quizModel.js';
import userModel from '../models/userModel.js';
import classModel from '../models/classModel.js';
import questionModel from '../models/questionModel.js';

export const getUserResults = async (req, res) => {
    try {
        const results = await userQuizResultModel.find({ userId: req.user._id })
            .populate('quizId')
            .sort('-completedAt');
        
        // Calculate statistics
        const stats = {
            totalQuizzes: results.length,
            averageScore: results.reduce((sum, r) => sum + r.percentage, 0) / (results.length || 1),
            passedQuizzes: results.filter(r => r.passed).length,
            bestScore: results.length > 0 ? Math.max(...results.map(r => r.percentage)) : 0,
            totalPoints: results.reduce((sum, r) => sum + r.score, 0)
        };
        
        res.status(200).json({ results, stats });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getStatistics = async (req, res) => {
    try {
        const results = await userQuizResultModel.find({ userId: req.user._id });
        
        const statistics = {
            totalQuizzesTaken: results.length,
            averageScore: results.length > 0 ? results.reduce((sum, r) => sum + r.percentage, 0) / results.length : 0,
            passRate: results.length > 0 ? (results.filter(r => r.passed).length / results.length) * 100 : 0,
            totalPoints: results.reduce((sum, r) => sum + r.score, 0),
            bestScore: results.length > 0 ? Math.max(...results.map(r => r.percentage)) : 0
        };
        
        res.status(200).json({ statistics });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getQuizResults = async (req, res) => {
    try {
        const quiz = await quizModel.findById(req.params.quizId);
        
        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' });
        }
        
        // Students can only see their own results
        if (req.user.role === 'student') {
            const results = await userQuizResultModel.find({
                quizId: quiz._id,
                userId: req.user._id
            }).populate('quizId');
            
            return res.status(200).json(results);
        }
        
        // Teachers can see all results for their quizzes
        if (req.user.role === 'teacher' && quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        const results = await userQuizResultModel.find({ quizId: quiz._id })
            .populate('userId', 'name email totalPoints')
            .sort('-percentage');
        
        // Calculate detailed statistics
        const stats = {
            totalAttempts: results.length,
            averageScore: results.reduce((sum, r) => sum + r.percentage, 0) / (results.length || 1),
            passRate: results.length > 0 ? (results.filter(r => r.passed).length / results.length) * 100 : 0,
            highestScore: results.length > 0 ? Math.max(...results.map(r => r.percentage)) : 0,
            lowestScore: results.length > 0 ? Math.min(...results.map(r => r.percentage)) : 0,
            averageTimeSpent: results.reduce((sum, r) => sum + (r.timeSpent || 0), 0) / (results.length || 1)
        };
        
        res.status(200).json({ results, stats });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getResultById = async (req, res) => {
    try {
        const result = await userQuizResultModel.findById(req.params.id)
            .populate('quizId')
            .populate('answers.questionId');
        
        if (!result) {
            return res.status(404).json({ error: 'Result not found' });
        }
        
        // Check permissions
        if (result.userId.toString() !== req.user._id.toString() && 
            req.user.role !== 'teacher' && 
            req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        // If teacher, check if they own the quiz
        if (req.user.role === 'teacher') {
            const quiz = await quizModel.findById(result.quizId);
            if (quiz.createdBy.toString() !== req.user._id.toString()) {
                return res.status(403).json({ error: 'Access denied' });
            }
        }
        
        res.status(200).json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getLeaderboard = async (req, res) => {
    try {
        const { quizId, classId, limit = 20 } = req.query;
        
        if (quizId) {
            // Leaderboard for specific quiz
            const results = await userQuizResultModel.find({ quizId })
                .populate('userId', 'name email totalPoints')
                .sort('-percentage')
                .limit(parseInt(limit));
            
            return res.status(200).json(results);
        }
        
        if (classId) {
            // Leaderboard for class
            const classObj = await classModel.findById(classId);
            if (!classObj) {
                return res.status(404).json({ error: 'Class not found' });
            }
            
            const studentIds = classObj.students;
            const students = await userModel.find({ _id: { $in: studentIds } })
                .select('name email totalPoints');
            
            // Get best scores for each student across all quizzes
            const leaderboard = await Promise.all(students.map(async (student) => {
                const results = await userQuizResultModel.find({ userId: student._id });
                const totalScore = results.reduce((sum, r) => sum + r.score, 0);
                const averagePercentage = results.reduce((sum, r) => sum + r.percentage, 0) / (results.length || 1);
                const quizzesCompleted = results.length;
                
                return {
                    user: { name: student.name, email: student.email },
                    totalScore,
                    averagePercentage,
                    quizzesCompleted,
                    totalPoints: student.totalPoints
                };
            }));
            
            const sortedLeaderboard = leaderboard.sort((a, b) => b.totalScore - a.totalScore).slice(0, parseInt(limit));
            return res.status(200).json(sortedLeaderboard);
        }
        
        // Global leaderboard - best students overall
        const leaderboard = await userQuizResultModel.aggregate([
            {
                $group: {
                    _id: '$userId',
                    totalScore: { $sum: '$score' },
                    averagePercentage: { $avg: '$percentage' },
                    quizzesCompleted: { $sum: 1 },
                    bestPercentage: { $max: '$percentage' }
                }
            },
            {
                $sort: { totalScore: -1 }
            },
            {
                $limit: parseInt(limit)
            }
        ]);
        
        // Populate user info
        const userIds = leaderboard.map(item => item._id);
        const users = await userModel.find({ _id: { $in: userIds } }).select('name email totalPoints');
        
        const populatedLeaderboard = leaderboard.map(item => {
            const user = users.find(u => u._id.toString() === item._id.toString());
            return {
                user: { name: user.name, email: user.email },
                totalScore: item.totalScore,
                averagePercentage: item.averagePercentage,
                quizzesCompleted: item.quizzesCompleted,
                bestPercentage: item.bestPercentage,
                totalPoints: user.totalPoints
            };
        });
        
        res.status(200).json(populatedLeaderboard);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getFailedQuestions = async (req, res) => {
    try {
        const results = await userQuizResultModel.find({
            userId: req.user._id,
            'answers.isCorrect': false
        }).populate('answers.questionId');
        
        const failedQuestions = {};
        
        results.forEach(result => {
            result.answers.forEach(answer => {
                if (!answer.isCorrect && answer.questionId) {
                    const qId = answer.questionId._id.toString();
                    if (!failedQuestions[qId]) {
                        failedQuestions[qId] = {
                            question: answer.questionId,
                            timesFailed: 0,
                            lastFailed: result.completedAt
                        };
                    }
                    failedQuestions[qId].timesFailed++;
                    if (result.completedAt > failedQuestions[qId].lastFailed) {
                        failedQuestions[qId].lastFailed = result.completedAt;
                    }
                }
            });
        });
        
        const sortedFailedQuestions = Object.values(failedQuestions)
            .sort((a, b) => b.timesFailed - a.timesFailed)
            .slice(0, 10);
        
        res.status(200).json(sortedFailedQuestions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getQuizAnalytics = async (req, res) => {
    try {
        const quiz = await quizModel.findById(req.params.quizId);
        
        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' });
        }
        
        if (quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        const results = await userQuizResultModel.find({ quizId: quiz._id });
        const questions = await questionModel.find({ quizId: quiz._id });
        
        // Analyze question performance
        const questionPerformance = questions.map(question => {
            let correctCount = 0;
            let totalAttempts = 0;
            
            results.forEach(result => {
                const answer = result.answers.find(a => a.questionId.toString() === question._id.toString());
                if (answer) {
                    totalAttempts++;
                    if (answer.isCorrect) correctCount++;
                }
            });
            
            return {
                questionId: question._id,
                text: question.text,
                type: question.type,
                difficulty: question.difficulty,
                correctRate: totalAttempts > 0 ? (correctCount / totalAttempts) * 100 : 0,
                totalAttempts
            };
        });
        
        // Sort by most failed
        const mostFailedQuestions = [...questionPerformance].sort((a, b) => a.correctRate - b.correctRate).slice(0, 5);
        
        res.status(200).json({
            quiz: {
                title: quiz.title,
                topic: quiz.topic
            },
            totalAttempts: results.length,
            averageScore: results.reduce((sum, r) => sum + r.percentage, 0) / (results.length || 1),
            passRate: results.filter(r => r.passed).length / (results.length || 1) * 100,
            questionPerformance,
            mostFailedQuestions
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};