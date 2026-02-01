const User = require('../models/User');


exports.getMyGamification = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('gamification');
        const data = user.gamification || { points: 0, level: 1, badges: [] };
        res.json(data);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// Internal Helper to Add Points
exports.addPoints = async (userId, pointsToAdd, reason) => {
    try {
        const user = await User.findById(userId);
        if (!user) return;

        // Init if missing
        if (!user.gamification) {
            user.gamification = { points: 0, level: 1, badges: [] };
        }

        user.gamification.points += pointsToAdd;

        // Level Up Logic (Simple: Level = 1 + floor(points / 100))
        const newLevel = 1 + Math.floor(user.gamification.points / 100);
        if (newLevel > user.gamification.level) {
            user.gamification.level = newLevel;
            // Could emit socket event here for "Level Up" toast
        }

        // Badge Logic (Simple Checks)
        const currentBadges = user.gamification.badges.map(b => b.id);

        // Check: First 100 Points
        if (user.gamification.points >= 100 && !currentBadges.includes('points_100')) {
            user.gamification.badges.push({
                id: 'points_100',
                name: 'Century Club',
                icon: '💯',
                description: 'Earned your first 100 points!'
            });
        }

        // Check: Level 5
        if (newLevel >= 5 && !currentBadges.includes('level_5')) {
            user.gamification.badges.push({
                id: 'level_5',
                name: 'High Flyer',
                icon: '🚀',
                description: 'Reached Level 5'
            });
        }

        await user.save();
        return { points: user.gamification.points, level: user.gamification.level, added: pointsToAdd };
    } catch (err) {
        console.error("Error adding points:", err);
    }
};
