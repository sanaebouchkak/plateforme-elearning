const db = require('../config/db');

// ================================
// GET COURS BY FORMATION
// ================================
const getCoursbyFormation = async (req, res) => {
    try {
        const { formation_id } = req.params;
        const [cours] = await db.query(
            'SELECT * FROM cours WHERE formation_id = ? ORDER BY order_index',
            [formation_id]
        );
        res.json(cours);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

// ================================
// GET ONE COURS
// ================================
const getCours = async (req, res) => {
    try {
        const { id } = req.params;
        const [cours] = await db.query('SELECT * FROM cours WHERE id = ?', [id]);
        if (cours.length === 0) return res.status(404).json({ message: 'Cours non trouvé' });

        const [commentaires] = await db.query(
            `SELECT c.*, u.name as student_name 
             FROM commentaires c 
             JOIN users u ON c.student_id = u.id 
             WHERE c.cours_id = ? 
             ORDER BY c.created_at DESC`,
            [id]
        );

        res.json({ ...cours[0], commentaires });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

// ================================
// CREATE COURS (professor)
// ================================
const createCours = async (req, res) => {
    try {
        const { formation_id, title, description, type, duration, order_index, module } = req.body;
        const file_url = req.file ? req.file.filename : null;

        await db.query(
            'INSERT INTO cours (formation_id, title, description, type, file_url, duration, order_index, module) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [formation_id, title, description, type, file_url, duration || 0, order_index || 0, module]
        );

        res.status(201).json({ message: 'Cours créé avec succès' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

// ================================
// UPDATE COURS (professor)
// ================================
const updateCours = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, type, duration, order_index, module } = req.body;

        await db.query(
            'UPDATE cours SET title = ?, description = ?, type = ?, duration = ?, order_index = ?, module = ? WHERE id = ?',
            [title, description, type, duration, order_index, module, id]
        );

        res.json({ message: 'Cours mis à jour' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

// ================================
// DELETE COURS (professor)
// ================================
const deleteCours = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM cours WHERE id = ?', [id]);
        res.json({ message: 'Cours supprimé' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

// ================================
// UPDATE PROGRESS (student)
// katkhzen ila cours completed wla mashi
// ================================
const updateProgress = async (req, res) => {
    try {
        const { id } = req.params;
        const student_id = req.user.id;
        const { completed } = req.body;

        await db.query(`
            INSERT INTO progress (student_id, cours_id, completed)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE completed = ?, last_watched_at = CURRENT_TIMESTAMP
        `, [student_id, id, completed, completed]);

        res.json({ message: 'Progression mise à jour' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

// ================================
// GET PROGRESS BY FORMATION (student)
// katjib les cours li kmmlhom student f formation
// ================================
const getProgressByFormation = async (req, res) => {
    try {
        const { formation_id } = req.params;
        const student_id = req.user.id;

        const [rows] = await db.query(
            `SELECT cours_id FROM progress 
             WHERE student_id = ? 
             AND cours_id IN (SELECT id FROM cours WHERE formation_id = ?) 
             AND completed = 1`,
            [student_id, formation_id]
        );

        const completedIds = rows.map(r => r.cours_id);
        res.json({ completedIds });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

// ================================
// ADD COMMENTAIRE (student)
// ================================
const addCommentaire = async (req, res) => {
    try {
        const { id } = req.params;
        const student_id = req.user.id;
        const { content } = req.body;

        await db.query(
            'INSERT INTO commentaires (student_id, cours_id, content) VALUES (?, ?, ?)',
            [student_id, id, content]
        );

        res.json({ message: 'Commentaire ajouté' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

module.exports = {
    getCoursbyFormation,
    getCours,
    createCours,
    updateCours,
    deleteCours,
    updateProgress,
    getProgressByFormation,
    addCommentaire
};