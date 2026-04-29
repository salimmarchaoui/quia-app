import questionModel from '../models/questionModel.js';
import quizModel from '../models/quizModel.js';
import userModel from '../models/userModel.js';

export const createQuestion = async (req, res) => {
    try {
        const quiz = await quizModel.findById(req.params.quizId);
        
        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' });
        }
        
        if (quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        const { text, type, options, fillBlankAnswer, difficulty, points, explanation } = req.body;
        
        // Validation based on question type
        if (type === 'fill_blank' && !fillBlankAnswer) {
            return res.status(400).json({ error: 'Fill blank questions require an answer' });
        }
        
        if ((type === 'single' || type === 'multiple' || type === 'true_false') && (!options || options.length === 0)) {
            return res.status(400).json({ error: 'Multiple choice questions require options' });
        }
        
        // For true/false, ensure exactly 2 options
        if (type === 'true_false' && options && options.length !== 2) {
            return res.status(400).json({ error: 'True/False questions must have exactly 2 options' });
        }
        
        const question = await questionModel.create({
            quizId: quiz._id,
            text,
            type,
            options: options || [],
            fillBlankAnswer,
            difficulty: difficulty || 1,
            points: points || 10,
            explanation: explanation || ''
        });
        
        res.status(201).json({ message: 'Question created successfully', question });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getQuestionsByQuiz = async (req, res) => {
    try {
        const quiz = await quizModel.findById(req.params.quizId);
        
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
        
        const includeAnswers = req.user.role === 'teacher' || quiz.createdBy.toString() === req.user._id.toString();
        
        let questions;
        if (includeAnswers) {
            questions = await questionModel.find({ quizId: quiz._id });
        } else {
            questions = await questionModel.find({ quizId: quiz._id })
                .select('-options.isCorrect -fillBlankAnswer');
        }
        
        res.status(200).json(questions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getQuestionById = async (req, res) => {
    try {
        const question = await questionModel.findById(req.params.id);
        
        if (!question) {
            return res.status(404).json({ error: 'Question not found' });
        }
        
        const quiz = await quizModel.findById(question.quizId);
        
        // Check permissions
        if (req.user.role === 'student' && quiz.classId) {
            const user = await userModel.findById(req.user._id);
            if (!user.classes || !user.classes.includes(quiz.classId)) {
                return res.status(403).json({ error: 'Access denied' });
            }
        } else if (req.user.role === 'teacher' && quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        // Hide answers for students
        if (req.user.role === 'student') {
            const { options, fillBlankAnswer, ...safeQuestion } = question.toObject();
            const safeOptions = options?.map(opt => ({ text: opt.text }));
            return res.status(200).json({ ...safeQuestion, options: safeOptions });
        }
        
        res.status(200).json(question);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const updateQuestion = async (req, res) => {
    try {
        const question = await questionModel.findById(req.params.id);
        
        if (!question) {
            return res.status(404).json({ error: 'Question not found' });
        }
        
        const quiz = await quizModel.findById(question.quizId);
        if (quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        const updatedQuestion = await questionModel.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        
        res.status(200).json({ message: 'Question updated successfully', question: updatedQuestion });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const deleteQuestion = async (req, res) => {
    try {
        const question = await questionModel.findById(req.params.id);
        
        if (!question) {
            return res.status(404).json({ error: 'Question not found' });
        }
        
        const quiz = await quizModel.findById(question.quizId);
        if (quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        await questionModel.findByIdAndDelete(req.params.id);
        
        res.status(200).json({ message: 'Question deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const bulkCreateQuestions = async (req, res) => {
    try {
        const { questions } = req.body;
        const quiz = await quizModel.findById(req.params.quizId);
        
        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' });
        }
        
        if (quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        const createdQuestions = [];
        for (const questionData of questions) {
            const question = await questionModel.create({
                quizId: quiz._id,
                ...questionData
            });
            createdQuestions.push(question);
        }
        
        res.status(201).json({ 
            message: `${createdQuestions.length} questions created successfully`,
            questions: createdQuestions 
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};