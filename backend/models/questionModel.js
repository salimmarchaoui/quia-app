import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
    quizId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
        required: true
    },
    text: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['single', 'multiple', 'fill_blank', 'true_false'],
        required: true
    },
    options: [{
        text: String,
        isCorrect: Boolean
    }],
    fillBlankAnswer: {
        type: String,
        required: function() { return this.type === 'fill_blank'; }
    },
    difficulty: {
        type: Number,
        min: 1,
        max: 5,
        default: 1
    },
    points: {
        type: Number,
        default: 10
    },
    explanation: {
        type: String,
        default: ''
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const questionModel = mongoose.model('Question', questionSchema);
export default questionModel;