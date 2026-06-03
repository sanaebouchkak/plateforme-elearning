const express = require('express');
const router = express.Router();
const { verifyToken, verifyRole } = require('../middleware/auth');
const {
    getCoursbyFormation,
    getCours,
    createCours,
    updateCours,
    deleteCours,
    updateProgress,
    getProgressByFormation,
    addCommentaire
} = require('../controllers/coursController');

const multer = require('multer');
const path = require('path');

// multer config pour upload fichiers cours (video/pdf)
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'src/uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// =============================
// PUBLIC ROUTES
// =============================
router.get('/formation/:formation_id', getCoursbyFormation);
router.get('/:id', getCours);

// =============================
// PROFESSOR ROUTES
// =============================
router.post('/', verifyToken, verifyRole('professor', 'admin'), upload.single('file'), createCours);
router.put('/:id', verifyToken, verifyRole('professor', 'admin'), updateCours);
router.delete('/:id', verifyToken, verifyRole('professor', 'admin'), deleteCours);

// =============================
// STUDENT ROUTES
// =============================
router.post('/:id/progress', verifyToken, verifyRole('student'), updateProgress);
router.post('/:id/commentaire', verifyToken, verifyRole('student'), addCommentaire);

// katjib progress dyal student f formation wa7da
router.get('/formation/:formation_id/progress', verifyToken, verifyRole('student'), getProgressByFormation);

module.exports = router;