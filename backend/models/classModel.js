import mongoose from 'mongoose';

const classSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    students: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    accessCode: {
        type: String,
        unique: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Generate unique access code
classSchema.pre('save', async function(next) {
    if (!this.accessCode) {
        this.accessCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    }
    next();
});

const classModel = mongoose.model('Class', classSchema);
export default classModel;