import classModel from '../models/classModel.js';
import userModel from '../models/userModel.js';
import quizModel from '../models/quizModel.js';

export const createClass = async (req, res) => {
    try {
        const { name } = req.body;
        
        if (!name) {
            return res.status(400).json({ error: 'Class name is required' });
        }
        
        const classObj = await classModel.create({
            name,
            teacherId: req.user._id
        });
        
        res.status(201).json({ message: 'Class created successfully', class: classObj });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getMyClasses = async (req, res) => {
    try {
        let classes;
        
        if (req.user.role === 'teacher') {
            classes = await classModel.find({ teacherId: req.user._id })
                .populate('students', 'name email totalPoints');
        } else {
            // For students, get classes they are enrolled in
            const user = await userModel.findById(req.user._id).populate('classes');
            classes = user.classes || [];
            
            // Also populate teacher info for each class
            classes = await Promise.all(classes.map(async (cls) => {
                return await classModel.findById(cls._id).populate('teacherId', 'name email');
            }));
        }
        
        res.status(200).json(classes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getClassById = async (req, res) => {
    try {
        const classObj = await classModel.findById(req.params.id)
            .populate('teacherId', 'name email')
            .populate('students', 'name email totalPoints');
        
        if (!classObj) {
            return res.status(404).json({ error: 'Class not found' });
        }
        
        // Check permissions
        if (req.user.role === 'student' && !classObj.students.some(s => s._id.toString() === req.user._id.toString())) {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        if (req.user.role === 'teacher' && classObj.teacherId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        // Get quizzes for this class
        const quizzes = await quizModel.find({ classId: classObj._id })
            .populate('createdBy', 'name');
        
        res.status(200).json({ ...classObj.toObject(), quizzes });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getClassStudents = async (req, res) => {
    try {
        const classObj = await classModel.findById(req.params.id)
            .populate('students', 'name email totalPoints');
        
        if (!classObj) {
            return res.status(404).json({ error: 'Class not found' });
        }
        
        if (classObj.teacherId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        res.status(200).json(classObj.students);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const updateClass = async (req, res) => {
    try {
        const classObj = await classModel.findById(req.params.id);
        if (!classObj) {
            return res.status(404).json({ error: 'Class not found' });
        }

        if (classObj.teacherId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }

        const { name } = req.body;
        if (!name) {
            return res.status(400).json({ error: 'Class name is required' });
        }

        classObj.name = name;
        await classObj.save();

        res.status(200).json({ message: 'Class updated successfully', class: classObj });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const deleteClass = async (req, res) => {
    try {
        const classObj = await classModel.findById(req.params.id);
        if (!classObj) {
            return res.status(404).json({ error: 'Class not found' });
        }

        if (classObj.teacherId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }

        await userModel.updateMany(
            { classes: classObj._id },
            { $pull: { classes: classObj._id } }
        );

        await quizModel.deleteMany({ classId: classObj._id });
        await classObj.remove();

        res.status(200).json({ message: 'Class deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const joinClass = async (req, res) => {
    try {
        const { accessCode } = req.body;
        
        if (!accessCode) {
            return res.status(400).json({ error: 'Access code required' });
        }
        
        const classObj = await classModel.findOne({ accessCode: accessCode.toUpperCase() });
        
        if (!classObj) {
            return res.status(404).json({ error: 'Invalid access code' });
        }
        
        if (classObj.students.includes(req.user._id)) {
            return res.status(400).json({ error: 'Already in this class' });
        }
        
        classObj.students.push(req.user._id);
        await classObj.save();
        
        // Add class to user
        await userModel.findByIdAndUpdate(req.user._id, {
            $addToSet: { classes: classObj._id }
        });
        
        res.status(200).json({ message: 'Joined class successfully', class: classObj });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const leaveClass = async (req, res) => {
    try {
        const classObj = await classModel.findById(req.params.id);
        
        if (!classObj) {
            return res.status(404).json({ error: 'Class not found' });
        }
        
        if (!classObj.students.includes(req.user._id)) {
            return res.status(400).json({ error: 'You are not in this class' });
        }
        
        classObj.students = classObj.students.filter(s => s.toString() !== req.user._id.toString());
        await classObj.save();
        
        // Remove class from user
        await userModel.findByIdAndUpdate(req.user._id, {
            $pull: { classes: classObj._id }
        });
        
        res.status(200).json({ message: 'Left class successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const removeStudentFromClass = async (req, res) => {
    try {
        const { classId, studentId } = req.params;
        
        const classObj = await classModel.findById(classId);
        
        if (!classObj) {
            return res.status(404).json({ error: 'Class not found' });
        }
        
        if (classObj.teacherId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        classObj.students = classObj.students.filter(s => s.toString() !== studentId);
        await classObj.save();
        
        // Remove class from student
        await userModel.findByIdAndUpdate(studentId, {
            $pull: { classes: classObj._id }
        });
        
        res.status(200).json({ message: 'Student removed successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getClassQuizzes = async (req, res) => {
    try {
        const classObj = await classModel.findById(req.params.id);
        
        if (!classObj) {
            return res.status(404).json({ error: 'Class not found' });
        }
        
        if (classObj.teacherId.toString() !== req.user._id.toString() && 
            !classObj.students.includes(req.user._id) &&
            req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        const quizzes = await quizModel.find({ classId: classObj._id })
            .populate('createdBy', 'name');
        
        res.status(200).json(quizzes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const generateNewAccessCode = async (req, res) => {
    try {
        const classObj = await classModel.findById(req.params.id);
        
        if (!classObj) {
            return res.status(404).json({ error: 'Class not found' });
        }
        
        if (classObj.teacherId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        // Generate new access code
        classObj.accessCode = Math.random().toString(36).substring(2, 8).toUpperCase();
        await classObj.save();
        
        res.status(200).json({ message: 'Access code regenerated', accessCode: classObj.accessCode });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};