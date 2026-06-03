import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import API from '../api/axios';

export default function FormationDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const { dark } = useTheme();
    const navigate = useNavigate();

    const [formation, setFormation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [enrolled, setEnrolled] = useState(false);
    const [msg, setMsg] = useState('');
    const [completedCours, setCompletedCours] = useState([]);
    const [myRating, setMyRating] = useState(null);
    const [hoverRating, setHoverRating] = useState(null);
    const [ratingMsg, setRatingMsg] = useState('');

    // couleurs dark/light
    const bg = dark ? '#080f1c' : '#f7f6f4';
    const cardBg = dark ? '#0d1829' : '#ffffff';
    const border = dark ? 'rgba(255,255,255,0.07)' : '#e8e6e1';
    const textPrimary = dark ? '#ffffff' : '#111111';
    const textSecondary = dark ? 'rgba(255,255,255,0.4)' : '#6b7280';

    useEffect(() => {
        // katjib formation mn DB
        API.get(`/formations/${id}`).then(res => {
            setFormation(res.data);
            setLoading(false);
        }).catch(() => setLoading(false));

        if (user?.role === 'student') {
            // katcheck ila inscrit
            API.get(`/formations/${id}/is-enrolled`)
                .then(res => setEnrolled(res.data.enrolled))
                .catch(() => {});

            // katjib rating dyalu
            API.get(`/formations/${id}/my-rating`)
                .then(res => setMyRating(res.data.rating))
                .catch(() => {});

            // katjib progress réel mn DB
            API.get(`/cours/formation/${id}/progress`)
                .then(res => setCompletedCours(res.data.completedIds || []))
                .catch(() => {});
        }
    }, [id]);

    // inscription f formation
    const handleEnroll = async () => {
        if (!user) return navigate('/login');
        try {
            await API.post(`/formations/${id}/enroll`);
            setEnrolled(true);
            setMsg('Inscription réussie! 🎉');
        } catch (err) {
            setMsg(err.response?.data?.message || 'Erreur');
        }
    };

    // noter formation
    const handleRate = async (rating) => {
        try {
            await API.post(`/formations/${id}/rate`, { rating });
            setMyRating(rating);
            setRatingMsg('Note enregistrée ✅');
            setTimeout(() => setRatingMsg(''), 2000);
            API.get(`/formations/${id}`).then(res => setFormation(res.data));
        } catch (err) {
            setRatingMsg(err.response?.data?.message || 'Erreur');
        }
    };

    // toggle cours completed - katdir API call w tsave f DB
    const handleToggleCours = async (coursId) => {
        const isCompleted = completedCours.includes(coursId);

        // update local state mbachar bach yban responsive
        setCompletedCours(prev =>
            isCompleted ? prev.filter(x => x !== coursId) : [...prev, coursId]
        );

        // save f DB
        try {
            await API.post(`/cours/${coursId}/progress`, { completed: !isCompleted });
        } catch (e) {
            // ila fshel API - rja3 l state qdiim
            setCompletedCours(prev =>
                isCompleted ? [...prev, coursId] : prev.filter(x => x !== coursId)
            );
        }
    };

    // groupe les cours par module
    const getModules = (cours) => {
        const modules = {};
        cours?.forEach(c => {
            const mod = c.module || 'Général';
            if (!modules[mod]) modules[mod] = [];
            modules[mod].push(c);
        });
        return modules;
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center" style={{ background: bg }}>
            <div className="text-center">
                <div className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-4"
                    style={{ borderColor: '#3b82f6', borderTopColor: 'transparent' }}></div>
                <p className="text-sm" style={{ color: textSecondary }}>Chargement...</p>
            </div>
        </div>
    );

    if (!formation) return (
        <div className="min-h-screen flex items-center justify-center" style={{ background: bg }}>
            <div className="text-center">
                <div className="text-5xl mb-4">😕</div>
                <p style={{ color: textSecondary }}>Filière non trouvée</p>
            </div>
        </div>
    );

    const modules = getModules(formation.cours);
    const total = formation.cours?.length || 0;
    const progress = total > 0 ? Math.round((completedCours.length / total) * 100) : 0;

    return (
        <div className="min-h-screen transition-colors duration-300" style={{ background: bg }}>
            <div className="max-w-4xl mx-auto px-6 py-10">

                {/* bouton retour */}
                <button onClick={() => navigate('/formations')}
                    className="flex items-center gap-2 text-sm font-medium mb-6 transition-all hover:gap-3"
                    style={{ color: '#3b82f6' }}>
                    ← Retour aux filières
                </button>

                {/* carte principale formation */}
                <div className="rounded-xl p-6 mb-6" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <div className="flex gap-5 items-start">

                        {/* thumbnail */}
                        <div className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl flex-shrink-0 overflow-hidden"
                            style={{ background: dark ? 'rgba(59,130,246,0.1)' : '#eff6ff' }}>
                            {formation.thumbnail
                                ? <img src={`http://localhost:5000/uploads/${formation.thumbnail}`} className="w-full h-full object-cover" alt="" />
                                : '💻'}
                        </div>

                        <div className="flex-1">
                            {/* badges level w category */}
                            <div className="flex gap-2 mb-3">
                                <span className="text-xs px-2 py-1 rounded-full font-medium"
                                    style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>
                                    {formation.level}
                                </span>
                                {formation.category && (
                                    <span className="text-xs px-2 py-1 rounded-full"
                                        style={{ background: dark ? 'rgba(255,255,255,0.05)' : '#f7f6f4', color: textSecondary }}>
                                        {formation.category}
                                    </span>
                                )}
                            </div>

                            {/* titre */}
                            <h1 className="text-xl font-semibold mb-2" style={{ color: textPrimary }}>{formation.title}</h1>
                            <p className="text-sm mb-4 leading-relaxed" style={{ color: textSecondary }}>{formation.description}</p>

                            {/* stats */}
                            <div className="flex gap-5 text-sm mb-5 flex-wrap" style={{ color: textSecondary }}>
                                <span>👨‍🏫 {formation.professor_name}</span>
                                <span>👥 {formation.students_count || 0}</span>
                                <span>⭐ {formation.avg_rating ? Number(formation.avg_rating).toFixed(1) : 'N/A'}</span>
                                <span>📂 {total} cours</span>
                            </div>

                            {/* rating stars - ghi ila student inscrit */}
                            {user?.role === 'student' && enrolled && (
                                <div className="mb-5">
                                    <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: textSecondary }}>
                                        {myRating ? 'Votre note :' : 'Noter :'}
                                    </p>
                                    <div className="flex gap-1 items-center">
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <button key={star}
                                                onClick={() => handleRate(star)}
                                                onMouseEnter={() => setHoverRating(star)}
                                                onMouseLeave={() => setHoverRating(null)}
                                                className="text-xl transition-transform hover:scale-110">
                                                {star <= (hoverRating || myRating || 0) ? '⭐' : '☆'}
                                            </button>
                                        ))}
                                        {myRating && (
                                            <span className="text-xs ml-2" style={{ color: textSecondary }}>{myRating}/5</span>
                                        )}
                                    </div>
                                    {ratingMsg && <p className="text-xs mt-1" style={{ color: '#22c55e' }}>{ratingMsg}</p>}
                                </div>
                            )}

                            {/* progress bar - katban completedCours mn DB */}
                            {total > 0 && (
                                <div className="mb-5">
                                    <div className="flex justify-between text-xs mb-2">
                                        <span style={{ color: textSecondary }}>{completedCours.length}/{total} complétés</span>
                                        <span style={{ color: '#3b82f6' }}>{progress}%</span>
                                    </div>
                                    <div className="h-1.5 rounded-full" style={{ background: dark ? 'rgba(255,255,255,0.1)' : '#e8e6e1' }}>
                                        <div className="h-1.5 rounded-full transition-all duration-500"
                                            style={{ width: `${progress}%`, background: '#3b82f6' }}></div>
                                    </div>
                                </div>
                            )}

                            {msg && <p className="text-sm font-medium mb-3" style={{ color: '#22c55e' }}>{msg}</p>}

                            {/* boutons action */}
                            <div className="flex gap-3 flex-wrap">
                                {user?.role === 'student' && !enrolled && (
                                    <button onClick={handleEnroll}
                                        className="px-5 py-2 rounded-lg text-sm font-semibold text-white transition"
                                        style={{ background: '#3b82f6' }}>
                                        S'inscrire à cette filière
                                    </button>
                                )}
                                {enrolled && (
                                    <span className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold"
                                        style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.2)' }}>
                                        ✅ Inscrit
                                    </span>
                                )}

                                {/* bouton certificat - katban ghi ila 100% */}
                                {enrolled && progress === 100 && (
                                    <button onClick={() => navigate(`/certificate/${id}`)}
                                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white transition"
                                        style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                                        🏅 Télécharger certificat
                                    </button>
                                )}

                                {(user?.role === 'professor' || user?.role === 'admin') && (
                                    <button onClick={() => navigate(`/create-cours/${id}`)}
                                        className="px-5 py-2 rounded-lg text-sm font-semibold text-white transition"
                                        style={{ background: '#16a34a' }}>
                                        + Ajouter un cours
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* titre contenu */}
                <h2 className="text-base font-semibold mb-4" style={{ color: textPrimary }}>
                    📖 Contenu — {Object.keys(modules).length} module{Object.keys(modules).length > 1 ? 's' : ''}
                </h2>

                {total === 0 ? (
                    <div className="text-center py-12 rounded-xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
                        <div className="text-4xl mb-3">📭</div>
                        <p style={{ color: textSecondary }}>Aucun cours disponible</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {Object.entries(modules).map(([moduleName, coursList]) => (
                            <div key={moduleName} className="rounded-xl overflow-hidden"
                                style={{ background: cardBg, border: `1px solid ${border}` }}>

                                {/* header module */}
                                <div className="px-5 py-3 flex items-center gap-3"
                                    style={{ background: dark ? 'rgba(255,255,255,0.03)' : '#f7f6f4', borderBottom: `1px solid ${border}` }}>
                                    <span style={{ color: '#3b82f6' }}>📂</span>
                                    <span className="font-medium text-sm flex-1" style={{ color: textPrimary }}>{moduleName}</span>
                                    <span className="text-xs px-2 py-0.5 rounded-full"
                                        style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>
                                        {coursList.length} cours
                                    </span>
                                </div>

                                {/* liste cours */}
                                {coursList.map((c, ci) => {
                                    const done = completedCours.includes(c.id);
                                    return (
                                        <div key={c.id}
                                            className="px-5 py-3 flex items-center gap-4"
                                            style={{
                                                borderBottom: `1px solid ${border}`,
                                                background: done ? (dark ? 'rgba(34,197,94,0.05)' : '#f0fdf4') : 'transparent'
                                            }}>

                                            {/* bouton toggle completed - katdir API call f DB */}
                                            <button
                                                onClick={() => handleToggleCours(c.id)}
                                                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 transition hover:scale-110"
                                                style={{
                                                    background: done ? 'rgba(34,197,94,0.15)' : 'rgba(59,130,246,0.1)',
                                                    color: done ? '#22c55e' : '#3b82f6'
                                                }}>
                                                {done ? '✓' : ci + 1}
                                            </button>

                                            {/* titre cours - katdir l CoursViewer */}
                                            <span
                                                onClick={() => navigate(`/cours/${c.id}`)}
                                                className="flex-1 text-sm cursor-pointer hover:underline"
                                                style={{
                                                    color: done ? textSecondary : textPrimary,
                                                    textDecoration: done ? 'line-through' : 'none'
                                                }}>
                                                {c.title}
                                            </span>

                                            {/* durée */}
                                            {c.duration > 0 && (
                                                <span className="text-xs px-2 py-0.5 rounded-lg"
                                                    style={{ color: textSecondary, background: dark ? 'rgba(255,255,255,0.04)' : '#f7f6f4' }}>
                                                    {c.duration} min
                                                </span>
                                            )}

                                            {/* type icon */}
                                            <span className="text-sm opacity-50">
                                                {c.type === 'video' ? '🎬' : '📄'}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}