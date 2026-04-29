import mongoose from 'mongoose';

const userQuizResultSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    quizId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
        required: true
    },
    score: {
        type: Number,
        required: true
    },
    percentage: {
        type: Number,
        required: true
    },
    passed: {
        type: Boolean,
        required: true
    },
    timeSpent: {
        type: Number, // in seconds
        default: 0
    },
    answers: [{
        questionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Question'
        },
        userAnswer: mongoose.Schema.Types.Mixed,
        isCorrect: Boolean,
        pointsEarned: Number
    }],
    completedAt: {
        type: Date,
        default: Date.now
    }
});

const userQuizResultModel = mongoose.model('UserQuizResult', userQuizResultSchema);
export default userQuizResultModel;