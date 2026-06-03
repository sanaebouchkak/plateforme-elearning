const express = require('express');
const router = express.Router();
const { verifyToken, verifyRole } = require('../middleware/auth');
const {
    getAllFormations,
    getFormation,
    createFormation,
    updateFormation,
    deleteFormation,
    enrollFormation
} = require('../controllers/formationController');
const { rateFormation, getMyRating } = require('../controllers/ratingController');

const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'src/uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// =============================
// NOTIFICATIONS - qbel /:id
// bach ma ykunsh conflict
// =============================

router.get('/notif/all', verifyToken, verifyRole('professor', 'admin'), async (req, res) => {
    try {
        const db = require('../config/db');
        const [notifications] = await db.query(`
            SELECT * FROM notifications
            WHERE professor_id = ?
            ORDER BY created_at DESC
            LIMIT 20
        `, [req.user.id]);
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
});

router.put('/notif/read-all', verifyToken, verifyRole('professor', 'admin'), async (req, res) => {
    try {
        const db = require('../config/db');
        await db.query(
            'UPDATE notifications SET is_read = 1 WHERE professor_id = ?',
            [req.user.id]
        );
        res.json({ message: 'Toutes lues' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

router.put('/notif/:id/read', verifyToken, verifyRole('professor', 'admin'), async (req, res) => {
    try {
        const db = require('../config/db');
        await db.query(
            'UPDATE notifications SET is_read = 1 WHERE id = ? AND professor_id = ?',
            [req.params.id, req.user.id]
        );
        res.json({ message: 'Notification lue' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

// =============================
// PUBLIC ROUTES
// =============================
router.get('/', getAllFormations);

// =============================
// ROUTES SPECIFIQUES - qbel /:id
// sinon Express katfhemhom k id
// =============================

// check enrollment
router.get('/:id/is-enrolled', verifyToken, verifyRole('student'), async (req, res) => {
    try {
        const db = require('../config/db');
        const [rows] = await db.query(
            'SELECT id FROM enrollments WHERE student_id = ? AND formation_id = ?',
            [req.user.id, req.params.id]
        );
        res.json({ enrolled: rows.length > 0 });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

// rating routes
router.post('/:id/rate', verifyToken, verifyRole('student'), rateFormation);
router.get('/:id/my-rating', verifyToken, verifyRole('student'), getMyRating);

// enroll
router.post('/:id/enroll', verifyToken, verifyRole('student'), enrollFormation);

// =============================
// /:id - mn b3d les routes specifiques
// =============================
router.get('/:id', getFormation);

// =============================
// PROTECTED ROUTES professor
// =============================
router.post('/', verifyToken, verifyRole('professor', 'admin'), upload.single('thumbnail'), createFormation);
router.put('/:id', verifyToken, verifyRole('professor', 'admin'), upload.single('thumbnail'), updateFormation);
router.delete('/:id', verifyToken, verifyRole('professor', 'admin'), deleteFormation);

module.exports = router;