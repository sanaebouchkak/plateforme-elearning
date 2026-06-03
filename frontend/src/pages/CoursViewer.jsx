import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import API from '../api/axios';

export default function CoursViewer() {
    const { id } = useParams();
    const { user } = useAuth();
    const { dark } = useTheme();
    const navigate = useNavigate();

    const [cours, setCours] = useState(null);
    const [loading, setLoading] = useState(true);
    const [completed, setCompleted] = useState(false);
    const [comment, setComment] = useState('');
    const [comments, setComments] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    const bg = dark ? '#080f1c' : '#f7f6f4';
    const cardBg = dark ? '#0d1829' : '#ffffff';
    const border = dark ? 'rgba(255,255,255,0.07)' : '#e8e6e1';
    const textPrimary = dark ? '#ffffff' : '#111111';
    const textSecondary = dark ? 'rgba(255,255,255,0.4)' : '#6b7280';
    const inputBg = dark ? '#0A1628' : '#f7f6f4';

    useEffect(() => {
        API.get(`/cours/${id}`).then(res => {
            setCours(res.data);
            setComments(res.data.commentaires || []);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, [id]);

    const handleComplete = async () => {
        try {
            await API.post(`/cours/${id}/progress`, { completed: !completed });
            setCompleted(!completed);
        } catch (e) {}
    };

    const handleComment = async (e) => {
        e.preventDefault();
        if (!comment.trim()) return;
        setSubmitting(true);
        try {
            await API.post(`/cours/${id}/commentaire`, { content: comment });
            setComments(prev => [...prev, { content: comment, student_name: user?.name, created_at: new Date() }]);
            setComment('');
        } catch (e) {}
        setSubmitting(false);
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center" style={{ background: bg }}>
            <div className="text-center">
                <div className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-4"
                    style={{ borderColor: '#3b82f6', borderTopColor: 'transparent' }}></div>
                <p className="text-sm" style={{ color: textSecondary }}>Chargement du cours...</p>
            </div>
        </div>
    );

    if (!cours) return (
        <div className="min-h-screen flex items-center justify-center" style={{ background: bg }}>
            <div className="text-center">
                <div className="text-5xl mb-4">😕</div>
                <p style={{ color: textSecondary }}>Cours non trouvé</p>
                <button onClick={() => navigate(-1)} className="mt-4 text-sm font-medium" style={{ color: '#3b82f6' }}>← Retour</button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen transition-colors duration-300" style={{ background: bg }}>
            <div className="max-w-5xl mx-auto px-6 py-8">

                {/* retour */}
                <button onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-sm font-medium mb-6 transition hover:gap-3"
                    style={{ color: '#3b82f6' }}>
                    ← Retour
                </button>

                {/* header cours */}
                <div className="rounded-xl p-5 mb-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-3 flex-wrap">
                                <span>{cours.type === 'video' ? '🎬' : '📄'}</span>
                                <span className="text-xs px-2 py-1 rounded-full font-medium capitalize"
                                    style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>
                                    {cours.type}
                                </span>
                                {cours.module && (
                                    <span className="text-xs px-2 py-1 rounded-full"
                                        style={{ background: 'rgba(168,85,247,0.1)', color: '#a855f7' }}>
                                        📂 {cours.module}
                                    </span>
                                )}
                                {cours.duration > 0 && (
                                    <span className="text-xs px-2 py-1 rounded-full"
                                        style={{ background: dark ? 'rgba(255,255,255,0.05)' : '#f7f6f4', color: textSecondary }}>
                                        ⏱️ {cours.duration} min
                                    </span>
                                )}
                            </div>
                            <h1 className="text-lg font-semibold mb-2" style={{ color: textPrimary }}>{cours.title}</h1>
                            {cours.description && (
                                <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>{cours.description}</p>
                            )}
                        </div>
                        {user?.role === 'student' && (
                            <button onClick={handleComplete}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition flex-shrink-0"
                                style={{
                                    background: completed ? 'rgba(34,197,94,0.1)' : (dark ? 'rgba(255,255,255,0.05)' : '#f7f6f4'),
                                    color: completed ? '#22c55e' : textSecondary,
                                    border: `1px solid ${completed ? 'rgba(34,197,94,0.2)' : border}`
                                }}>
                                {completed ? '✅ Complété' : '⬜ Marquer fait'}
                            </button>
                        )}
                    </div>
                </div>

                {/* viewer */}
                <div className="rounded-xl overflow-hidden mb-5" style={{ border: `1px solid ${border}` }}>
                    {cours.type === 'video' ? (
                        <div className="aspect-video bg-black">
                            <video controls className="w-full h-full"
                                src={`http://localhost:5000/uploads/${cours.file_url}`}>
                                Votre navigateur ne supporte pas la lecture vidéo.
                            </video>
                        </div>
                    ) : (
                        <div style={{ height: '600px' }}>
                            <iframe src={`http://localhost:5000/uploads/${cours.file_url}`}
                                className="w-full h-full" title={cours.title} />
                        </div>
                    )}
                </div>

                {/* download */}
                <div className="flex justify-end mb-5">
                    <a href={`http://localhost:5000/uploads/${cours.file_url}`} download
                        className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold text-white transition"
                        style={{ background: '#3b82f6' }}>
                        ⬇️ Télécharger
                    </a>
                </div>

                {/* commentaires */}
                <div className="rounded-xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <h3 className="text-sm font-semibold mb-4" style={{ color: textPrimary }}>
                        💬 Commentaires ({comments.length})
                    </h3>

                    {user?.role === 'student' && (
                        <form onSubmit={handleComment} className="mb-5">
                            <div className="flex gap-3">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0"
                                    style={{ background: '#3b82f6' }}>
                                    {user?.name?.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 flex gap-2">
                                    <input
                                        className="flex-1 rounded-lg px-4 py-2.5 text-sm outline-none transition"
                                        style={{ background: inputBg, border: `1px solid ${border}`, color: textPrimary }}
                                        placeholder="Ajouter un commentaire..."
                                        value={comment}
                                        onChange={e => setComment(e.target.value)}
                                    />
                                    <button type="submit" disabled={submitting || !comment.trim()}
                                        className="px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition disabled:opacity-50"
                                        style={{ background: '#3b82f6' }}>
                                        {submitting ? '...' : 'Envoyer'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    )}

                    {comments.length === 0 ? (
                        <div className="text-center py-8">
                            <div className="text-3xl mb-2">💬</div>
                            <p className="text-sm" style={{ color: textSecondary }}>Aucun commentaire</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {comments.map((c, i) => (
                                <div key={i} className="flex gap-3">
                                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0"
                                        style={{ background: `hsl(${i * 60 + 200}, 70%, 50%)` }}>
                                        {c.student_name?.charAt(0).toUpperCase() || 'É'}
                                    </div>
                                    <div className="flex-1 rounded-lg px-4 py-3"
                                        style={{ background: dark ? 'rgba(255,255,255,0.03)' : '#f7f6f4', border: `1px solid ${border}` }}>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xs font-semibold" style={{ color: textPrimary }}>{c.student_name || 'Étudiant'}</span>
                                            <span className="text-xs" style={{ color: textSecondary }}>
                                                {new Date(c.created_at).toLocaleDateString('fr-FR')}
                                            </span>
                                        </div>
                                        <p className="text-sm" style={{ color: textSecondary }}>{c.content}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}