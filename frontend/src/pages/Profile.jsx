import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import API from '../api/axios';

export default function Profile() {
    const { user, logout } = useAuth();
    const { dark } = useTheme();
    const navigate = useNavigate();
    const [formations, setFormations] = useState([]);
    const [loading, setLoading] = useState(true);

    const bg = dark ? '#080f1c' : '#f7f6f4';
    const cardBg = dark ? '#0d1829' : '#ffffff';
    const border = dark ? 'rgba(255,255,255,0.07)' : '#e8e6e1';
    const textPrimary = dark ? '#ffffff' : '#111111';
    const textSecondary = dark ? 'rgba(255,255,255,0.4)' : '#6b7280';

    useEffect(() => {
        if (!user) return navigate('/login');
        API.get('/formations').then(res => {
            setFormations(res.data);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, [user]);

    return (
        <div className="min-h-screen transition-colors duration-300" style={{ background: bg }}>
            <div className="max-w-2xl mx-auto px-6 py-10">
                <h2 className="text-xl font-semibold mb-6" style={{ color: textPrimary }}>Mon Profil</h2>

                {/* profile card */}
                <div className="rounded-xl p-6 mb-5 flex gap-5 items-center"
                    style={{ background: '#1e3a5f' }}>
                    <div className="w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-semibold text-white flex-shrink-0"
                        style={{ background: '#3b82f6' }}>
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                        <h2 className="text-lg font-semibold text-white mb-1">{user?.name}</h2>
                        <p className="text-sm mb-3" style={{ color: 'rgba(255,255,255,0.5)' }}>{user?.email}</p>
                        <div className="flex gap-2 flex-wrap">
                            <span className="text-xs px-3 py-1 rounded-full"
                                style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.8)', border: '1px solid rgba(255,255,255,0.15)' }}>
                                {user?.role === 'student' ? '👨‍🎓 Étudiant' : '👨‍🏫 Professeur'}
                            </span>
                            <span className="text-xs px-3 py-1 rounded-full"
                                style={{ background: 'rgba(34,197,94,0.15)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.2)' }}>
                                ✅ Membre actif
                            </span>
                        </div>
                    </div>
                </div>

                {/* filières */}
                <h3 className="text-sm font-semibold mb-3" style={{ color: textPrimary }}>📚 Filières disponibles</h3>
                {loading ? (
                    <div className="space-y-2 mb-6">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="rounded-xl h-16 animate-pulse" style={{ background: cardBg, border: `1px solid ${border}` }}></div>
                        ))}
                    </div>
                ) : (
                    <div className="space-y-2 mb-6">
                        {formations.slice(0, 5).map((f) => (
                            <div key={f.id} onClick={() => navigate(`/formations/${f.id}`)}
                                className="rounded-xl p-4 flex items-center gap-3 cursor-pointer transition hover:-translate-y-0.5"
                                style={{ background: cardBg, border: `1px solid ${border}` }}>
                                <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
                                    style={{ background: 'rgba(59,130,246,0.1)' }}>💻</div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm font-medium truncate" style={{ color: textPrimary }}>{f.title}</div>
                                    <div className="text-xs mt-0.5" style={{ color: textSecondary }}>👨‍🏫 {f.professor_name}</div>
                                </div>
                                <span className="text-xs px-3 py-1 rounded-full"
                                    style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>
                                    Voir →
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                {/* logout */}
                <button onClick={() => { logout(); navigate('/login'); }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition"
                    style={{ color: '#ef4444', border: `1px solid rgba(239,68,68,0.2)`, background: 'rgba(239,68,68,0.05)' }}>
                    🚪 Se déconnecter
                </button>
            </div>
        </div>
    );
}