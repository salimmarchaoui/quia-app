import badgeModel from '../models/badgeModel.js';
import userModel from '../models/userModel.js';
import userQuizResultModel from '../models/userQuizResultModel.js';

// Predefined badges
const DEFAULT_BADGES = [
    {
        name: '🎯 First Blood',
        description: 'Complete your first quiz',
        icon: '🎯',
        requirement: 'quizzes_completed',
        requirementValue: 1,
        points: 10
    },
    {
        name: '🌟 Quiz Master',
        description: 'Complete 10 quizzes',
        icon: '🌟',
        requirement: 'quizzes_completed',
        requirementValue: 10,
        points: 100
    },
    {
        name: '💯 Perfect Score',
        description: 'Get 100% on any quiz',
        icon: '💯',
        requirement: 'perfect_score',
        requirementValue: 1,
        points: 50
    },
    {
        name: '👑 Quiz Champion',
        description: 'Get 100% on 5 different quizzes',
        icon: '👑',
        requirement: 'perfect_score',
        requirementValue: 5,
        points: 250
    },
    {
        name: '📚 Knowledge Seeker',
        description: 'Accumulate 500 points total',
        icon: '📚',
        requirement: 'score',
        requirementValue: 500,
        points: 50
    },
    {
        name: '🎓 Grand Master',
        description: 'Accumulate 2000 points total',
        icon: '🎓',
        requirement: 'score',
        requirementValue: 2000,
        points: 200
    },
    {
        name: '⚡ Speed Demon',
        description: 'Complete a quiz in under 5 minutes',
        icon: '⚡',
        requirement: 'speed',
        requirementValue: 300, // 5 minutes in seconds
        points: 30
    },
    {
        name: '🏆 Top Performer',
        description: 'Rank in top 3 of a quiz leaderboard',
        icon: '🏆',
        requirement: 'top_3',
        requirementValue: 1,
        points: 75
    }
];

export const initializeBadges = async () => {
    try {
        for (const badge of DEFAULT_BADGES) {
            await badgeModel.findOneAndUpdate(
                { name: badge.name },
                badge,
                { upsert: true, new: true }
            );
        }
        console.log('Badges initialized successfully');
    } catch (err) {
        console.error('Error initializing badges:', err);
    }
};

export const getAllBadges = async (req, res) => {
    try {
        const badges = await badgeModel.find();
        res.status(200).json(badges);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getBadgeById = async (req, res) => {
    try {
        const badge = await badgeModel.findById(req.params.id);
        if (!badge) {
            return res.status(404).json({ error: 'Badge not found' });
        }
        res.status(200).json(badge);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const createBadge = async (req, res) => {
    try {
        const { name, description, icon, requirement, requirementValue, points } = req.body;
        if (!name || !requirement || !points) {
            return res.status(400).json({ error: 'Missing badge data' });
        }

        const badge = await badgeModel.create({
            name,
            description: description || '',
            icon: icon || '🏅',
            requirement,
            requirementValue: requirementValue || 1,
            points
        });

        res.status(201).json({ message: 'Badge created successfully', badge });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const updateBadge = async (req, res) => {
    try {
        const badge = await badgeModel.findById(req.params.id);
        if (!badge) {
            return res.status(404).json({ error: 'Badge not found' });
        }

        Object.assign(badge, req.body);
        await badge.save();

        res.status(200).json({ message: 'Badge updated successfully', badge });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const deleteBadge = async (req, res) => {
    try {
        const badge = await badgeModel.findByIdAndDelete(req.params.id);
        if (!badge) {
            return res.status(404).json({ error: 'Badge not found' });
        }

        res.status(200).json({ message: 'Badge deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getUserBadges = async (req, res) => {
    try {
        const user = await userModel.findById(req.user._id).populate('badges');
        res.status(200).json(user.badges || []);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const checkAndAwardBadgesForUser = async (userId) => {
    try {
        const user = await userModel.findById(userId);
        if (!user) return [];
        
        const results = await userQuizResultModel.find({ userId });
        const badges = await badgeModel.find();
        
        const earnedBadges = [];
        const currentlyOwned = user.badges.map(b => b.toString());
        
        // Calculate user stats
        const totalQuizzesCompleted = results.length;
        const perfectScores = results.filter(r => r.percentage === 100).length;
        const totalScore = results.reduce((sum, r) => sum + r.score, 0);
        const fastestQuiz = Math.min(...results.map(r => r.timeSpent || Infinity));
        
        for (const badge of badges) {
            if (currentlyOwned.includes(badge._id.toString())) continue;
            
            let earned = false;
            
            switch (badge.requirement) {
                case 'quizzes_completed':
                    earned = totalQuizzesCompleted >= badge.requirementValue;
                    break;
                case 'perfect_score':
                    earned = perfectScores >= badge.requirementValue;
                    break;
                case 'score':
                    earned = totalScore >= badge.requirementValue;
                    break;
                case 'speed':
                    earned = fastestQuiz <= badge.requirementValue;
                    break;
                case 'top_3':
                    // This would need to be checked separately when a quiz is completed
                    // For now, we'll skip automatic awarding for this one
                    earned = false;
                    break;
            }
            
            if (earned) {
                earnedBadges.push(badge._id);
                user.totalPoints += badge.points;
            }
        }
        
        if (earnedBadges.length > 0) {
            user.badges.push(...earnedBadges);
            await user.save();
        }
        
        return earnedBadges;
    } catch (err) {
        console.error('Error checking badges:', err);
        return [];
    }
};

export const checkAndAwardBadges = async (req, res) => {
    try {
        const earnedBadges = await checkAndAwardBadgesForUser(req.user._id);
        res.status(200).json({ message: 'Badge check completed', earnedBadges });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const awardTop3Badge = async (userId, quizId) => {
    try {
        // Get top 3 for this quiz
        const topResults = await userQuizResultModel.find({ quizId })
            .sort('-percentage')
            .limit(3);
        
        const top3UserIds = topResults.map(r => r.userId.toString());
        
        if (top3UserIds.includes(userId.toString())) {
            const badge = await badgeModel.findOne({ requirement: 'top_3' });
            if (badge) {
                const user = await userModel.findById(userId);
                if (!user.badges.includes(badge._id)) {
                    user.badges.push(badge._id);
                    user.totalPoints += badge.points;
                    await user.save();
                    return badge;
                }
            }
        }
        return null;
    } catch (err) {
        console.error('Error awarding top 3 badge:', err);
        return null;
    }
};

export const getBadgeProgress = async (req, res) => {
    try {
        const results = await userQuizResultModel.find({ userId: req.user._id });
        const badges = await badgeModel.find();
        
        // Calculate user stats
        const totalQuizzesCompleted = results.length;
        const perfectScores = results.filter(r => r.percentage === 100).length;
        const totalScore = results.reduce((sum, r) => sum + r.score, 0);
        const fastestQuiz = Math.min(...results.map(r => r.timeSpent || Infinity));
        
        const progress = badges.map(badge => {
            let current = 0;
            let required = badge.requirementValue;
            let achieved = req.user.badges.includes(badge._id);
            
            switch (badge.requirement) {
                case 'quizzes_completed':
                    current = totalQuizzesCompleted;
                    break;
                case 'perfect_score':
                    current = perfectScores;
                    break;
                case 'score':
                    current = totalScore;
                    break;
                case 'speed':
                    current = fastestQuiz === Infinity ? 0 : fastestQuiz;
                    required = badge.requirementValue;
                    achieved = current <= required;
                    break;
            }
            
            return {
                ...badge.toObject(),
                current,
                required,
                achieved,
                progress: achieved ? 100 : Math.min(100, (current / required) * 100)
            };
        });
        
        res.status(200).json(progress);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};