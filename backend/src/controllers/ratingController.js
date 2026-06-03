const db = require('../config/db');

// ================================
// ADD / UPDATE RATING
// ================================
const rateFormation = async (req, res) => {
    try {
        const { id } = req.params; // formation_id
        const student_id = req.user.id;
        const { rating } = req.body;

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'Note entre 1 et 5 obligatoire' });
        }

        // Vérifier que l'étudiant est inscrit
        const [enrolled] = await db.query(
            'SELECT * FROM enrollments WHERE student_id = ? AND formation_id = ?',
            [student_id, id]
        );

        if (enrolled.length === 0) {
            return res.status(403).json({ message: 'Vous devez être inscrit pour noter' });
        }

        // Insert ou update si déjà noté
        await db.query(
            `INSERT INTO ratings (student_id, formation_id, rating)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE rating = ?`,
            [student_id, id, rating, rating]
        );

        res.json({ message: 'Note enregistrée' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

// ================================
// GET MY RATING FOR A FORMATION
// ================================
const getMyRating = async (req, res) => {
    try {
        const { id } = req.params;
        const student_id = req.user.id;

        const [rows] = await db.query(
            'SELECT rating FROM ratings WHERE student_id = ? AND formation_id = ?',
            [student_id, id]
        );

        res.json({ rating: rows.length > 0 ? rows[0].rating : null });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

module.exports = { rateFormation, getMyRating };