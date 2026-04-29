import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    icon: {
        type: String,
        required: true
    },
    requirement: {
        type: String,
        enum: ['score', 'quizzes_completed', 'perfect_score', 'streak', 'questions_correct'],
        required: true
    },
    requirementValue: {
        type: Number,
        required: true
    },
    points: {
        type: Number,
        default: 0
    }
});

const badgeModel = mongoose.model('Badge', badgeSchema);
export default badgeModel;