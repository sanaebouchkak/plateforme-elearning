const db = require('../config/db');

// ================================
// GET ALL FORMATIONS
// katjib cours_count zayda
// ================================
const getAllFormations = async (req, res) => {
    try {
        const [formations] = await db.query(`
            SELECT f.*, u.name as professor_name,
                COUNT(DISTINCT e.id) as students_count,
                COUNT(DISTINCT c.id) as cours_count,
                AVG(r.rating) as avg_rating
            FROM formations f
            LEFT JOIN users u ON f.professor_id = u.id
            LEFT JOIN enrollments e ON f.id = e.formation_id
            LEFT JOIN cours c ON f.id = c.formation_id
            LEFT JOIN ratings r ON f.id = r.formation_id
            GROUP BY f.id
            ORDER BY f.created_at DESC
        `);
        res.json(formations);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

// ================================
// GET ONE FORMATION
// ================================
const getFormation = async (req, res) => {
    try {
        const { id } = req.params;
        const [formations] = await db.query(`
            SELECT f.*, u.name as professor_name, u.bio as professor_bio,
                COUNT(DISTINCT e.id) as students_count,
                AVG(r.rating) as avg_rating
            FROM formations f
            LEFT JOIN users u ON f.professor_id = u.id
            LEFT JOIN enrollments e ON f.id = e.formation_id
            LEFT JOIN ratings r ON f.id = r.formation_id
            WHERE f.id = ?
            GROUP BY f.id
        `, [id]);

        if (formations.length === 0) {
            return res.status(404).json({ message: 'Formation non trouvée' });
        }

        // katjib les cours dyal had formation
        const [cours] = await db.query(
            'SELECT * FROM cours WHERE formation_id = ? ORDER BY order_index',
            [id]
        );

        res.json({ ...formations[0], cours });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

// ================================
// CREATE FORMATION (professor)
// ================================
const createFormation = async (req, res) => {
    try {
        const { title, description, level, category } = req.body;
        const professor_id = req.user.id;
        const thumbnail = req.file ? req.file.filename : null;

        await db.query(
            'INSERT INTO formations (title, description, thumbnail, level, category, professor_id) VALUES (?, ?, ?, ?, ?, ?)',
            [title, description, thumbnail, level, category, professor_id]
        );

        res.status(201).json({ message: 'Formation créée avec succès' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

// ================================
// UPDATE FORMATION (professor)
// katakhd thumbnail jdid ila kayn
// ================================
const updateFormation = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, level, category } = req.body;

        const [formation] = await db.query('SELECT * FROM formations WHERE id = ?', [id]);
        if (formation.length === 0) {
            return res.status(404).json({ message: 'Formation non trouvée' });
        }

        if (formation[0].professor_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        // ila kayn thumbnail jdid update-h wla khlli l-qdiim
        const thumbnail = req.file ? req.file.filename : formation[0].thumbnail;

        await db.query(
            'UPDATE formations SET title = ?, description = ?, level = ?, category = ?, thumbnail = ? WHERE id = ?',
            [title, description, level, category, thumbnail, id]
        );

        res.json({ message: 'Formation mise à jour' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

// ================================
// DELETE FORMATION (professor/admin)
// ================================
const deleteFormation = async (req, res) => {
    try {
        const { id } = req.params;

        const [formation] = await db.query('SELECT * FROM formations WHERE id = ?', [id]);
        if (formation.length === 0) {
            return res.status(404).json({ message: 'Formation non trouvée' });
        }

        if (formation[0].professor_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        await db.query('DELETE FROM formations WHERE id = ?', [id]);
        res.json({ message: 'Formation supprimée' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

// ================================
// ENROLL IN FORMATION (student)
// ================================
const enrollFormation = async (req, res) => {
    try {
        const { id } = req.params;
        const student_id = req.user.id;

        const [existing] = await db.query(
            'SELECT * FROM enrollments WHERE student_id = ? AND formation_id = ?',
            [student_id, id]
        );

        if (existing.length > 0) {
            return res.status(400).json({ message: 'Déjà inscrit' });
        }

        await db.query(
            'INSERT INTO enrollments (student_id, formation_id) VALUES (?, ?)',
            [student_id, id]
        );

        res.status(201).json({ message: 'Inscription réussie' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

module.exports = {
    getAllFormations,
    getFormation,
    createFormation,
    updateFormation,
    deleteFormation,
    enrollFormation
};