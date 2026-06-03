import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import API from '../api/axios';

export default function Dashboard() {
    const { user, logout } = useAuth();
    const { dark } = useTheme();
    const navigate = useNavigate();
    const [formations, setFormations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [deleteId, setDeleteId] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [showNotif, setShowNotif] = useState(false);
    const notifRef = useRef(null);

    const bg = dark ? '#080f1c' : '#f7f6f4';
    const cardBg = dark ? '#0d1829' : '#ffffff';
    const sidebarBg = dark ? '#0A1628' : '#ffffff';
    const border = dark ? 'rgba(255,255,255,0.07)' : '#e8e6e1';
    const textPrimary = dark ? '#ffffff' : '#111111';
    const textSecondary = dark ? 'rgba(255,255,255,0.4)' : '#6b7280';

    useEffect(() => {
        if (!user) return navigate('/login');

        API.get('/formations').then(res => {
            setFormations(res.data.filter(f => f.professor_id === user.id));
            setLoading(false);
        }).catch(() => setLoading(false));

        // ✅ route jdida mashi conflict
        API.get('/formations/notif/all')
            .then(res => setNotifications(res.data))
            .catch(() => {});
    }, [user]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setShowNotif(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleDelete = async (id) => {
        try {
            await API.delete(`/formations/${id}`);
            setFormations(prev => prev.filter(f => f.id !== id));
            setDeleteId(null);
        } catch (e) {}
    };

    const markAsRead = async (notif) => {
        if (notif.is_read) return;
        try {
            // ✅ route jdida
            await API.put(`/formations/notif/${notif.id}/read`);
            setNotifications(prev =>
                prev.map(n => n.id === notif.id ? { ...n, is_read: 1 } : n)
            );
        } catch (e) {}
    };

    const markAllRead = async () => {
        try {
            // ✅ route jdida
            await API.put('/formations/notif/read-all');
            setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
        } catch (e) {}
    };

    const formatTime = (time) => {
        const d = new Date(time);
        if (isNaN(d.getTime())) return 'Récemment';
        return d.toLocaleDateString('fr-FR', {
            day: 'numeric', month: 'short',
            hour: '2-digit', minute: '2-digit'
        });
    };

    const totalStudents = formations.reduce((a, f) => a + (Number(f.students_count) || 0), 0);
    const unreadCount = notifications.filter(n => !n.is_read).length;

    const tabs = [
        { id: 'overview', icon: '🏠', label: 'Vue générale' },
        { id: 'filieres', icon: '📚', label: 'Mes filières', badge: formations.length },
        { id: 'etudiants', icon: '👥', label: 'Étudiants', badge: totalStudents },
        { id: 'stats', icon: '📊', label: 'Statistiques' },
    ];

    return (
        <div className="flex min-h-screen transition-colors duration-300" style={{ background: bg }}>

            {/* SIDEBAR */}
            <div className="w-56 flex flex-col flex-shrink-0 sticky top-0 h-screen"
                style={{ background: sidebarBg, borderRight: `1px solid ${border}` }}>
                <div className="p-5" style={{ borderBottom: `1px solid ${border}` }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-semibold mb-3"
                        style={{ background: '#3b82f6' }}>
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-sm font-semibold" style={{ color: textPrimary }}>{user?.name}</div>
                    <div className="flex items-center gap-1.5 mt-1">
                        <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                        <span className="text-xs" style={{ color: '#3b82f6' }}>Professeur</span>
                    </div>
                </div>
                <nav className="flex-1 py-2">
                    {tabs.map(t => (
                        <button key={t.id} onClick={() => setActiveTab(t.id)}
                            className="w-full flex items-center gap-3 px-5 py-2.5 text-sm transition-all"
                            style={{
                                background: activeTab === t.id ? (dark ? 'rgba(59,130,246,0.1)' : '#eff6ff') : 'transparent',
                                color: activeTab === t.id ? '#3b82f6' : textSecondary,
                                fontWeight: activeTab === t.id ? 600 : 400,
                                borderLeft: activeTab === t.id ? '2px solid #3b82f6' : '2px solid transparent',
                            }}>
                            <span>{t.icon}</span>
                            <span className="flex-1 text-left">{t.label}</span>
                            {t.badge !== undefined && (
                                <span className="text-xs px-1.5 py-0.5 rounded-full"
                                    style={{
                                        background: activeTab === t.id ? 'rgba(59,130,246,0.15)' : (dark ? 'rgba(255,255,255,0.05)' : '#f7f6f4'),
                                        color: activeTab === t.id ? '#3b82f6' : textSecondary
                                    }}>
                                    {t.badge}
                                </span>
                            )}
                        </button>
                    ))}
                </nav>
                <div className="p-4" style={{ borderTop: `1px solid ${border}` }}>
                    <button onClick={() => { logout(); navigate('/login'); }}
                        className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition"
                        style={{ color: '#ef4444' }}>
                        🚪 Déconnexion
                    </button>
                </div>
            </div>

            {/* MAIN CONTENT */}
            <div className="flex-1 overflow-auto">

                {/* TOPBAR */}
                <div className="px-8 py-4 flex items-center justify-between sticky top-0 z-10"
                    style={{ background: sidebarBg, borderBottom: `1px solid ${border}` }}>
                    <h2 className="text-base font-semibold" style={{ color: textPrimary }}>
                        {tabs.find(t => t.id === activeTab)?.icon} {tabs.find(t => t.id === activeTab)?.label}
                    </h2>
                    <div className="flex items-center gap-3">

                        {/* NOTIFICATIONS */}
                        <div className="relative" ref={notifRef}>
                            <button onClick={() => setShowNotif(!showNotif)}
                                className="w-9 h-9 rounded-lg flex items-center justify-center relative transition"
                                style={{
                                    background: dark ? 'rgba(255,255,255,0.05)' : '#f7f6f4',
                                    border: `1px solid ${border}`
                                }}>
                                🔔
                                {unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-semibold">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>

                            {showNotif && (
                                <div className="absolute right-0 top-11 w-80 rounded-xl shadow-xl z-50 overflow-hidden"
                                    style={{ background: cardBg, border: `1px solid ${border}` }}>
                                    <div className="px-4 py-3 flex items-center justify-between"
                                        style={{ borderBottom: `1px solid ${border}` }}>
                                        <span className="text-sm font-semibold" style={{ color: textPrimary }}>
                                            Notifications{' '}
                                            {unreadCount > 0 && (
                                                <span className="ml-1 text-xs px-1.5 py-0.5 rounded-full bg-red-500 text-white">
                                                    {unreadCount}
                                                </span>
                                            )}
                                        </span>
                                        {unreadCount > 0 && (
                                            <button onClick={markAllRead}
                                                className="text-xs font-medium hover:underline"
                                                style={{ color: '#3b82f6' }}>
                                                Tout marquer lu
                                            </button>
                                        )}
                                    </div>

                                    <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                                        {notifications.length === 0 ? (
                                            <div className="text-center py-8">
                                                <div className="text-3xl mb-2">🔔</div>
                                                <p className="text-xs" style={{ color: textSecondary }}>Aucune notification</p>
                                            </div>
                                        ) : (
                                            notifications.map((n) => (
                                                <div key={n.id}
                                                    onClick={() => markAsRead(n)}
                                                    className="px-4 py-3 cursor-pointer transition"
                                                    style={{
                                                        borderBottom: `1px solid ${border}`,
                                                        background: !n.is_read
                                                            ? (dark ? 'rgba(59,130,246,0.08)' : '#eff6ff')
                                                            : 'transparent'
                                                    }}
                                                    onMouseEnter={e => e.currentTarget.style.background = dark ? 'rgba(255,255,255,0.03)' : '#f7f6f4'}
                                                    onMouseLeave={e => e.currentTarget.style.background = !n.is_read ? (dark ? 'rgba(59,130,246,0.08)' : '#eff6ff') : 'transparent'}>
                                                    <div className="flex items-start gap-2">
                                                        {!n.is_read && (
                                                            <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5"></span>
                                                        )}
                                                        <div className={!n.is_read ? '' : 'ml-4'}>
                                                            <p className="text-xs leading-relaxed" style={{ color: textPrimary }}>{n.msg}</p>
                                                            <p className="text-xs mt-1" style={{ color: textSecondary }}>{formatTime(n.created_at)}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <button onClick={() => navigate('/create-formation')}
                            className="text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
                            style={{ background: '#3b82f6' }}>
                            + Nouvelle filière
                        </button>
                    </div>
                </div>

                <div className="p-8">

                    {/* OVERVIEW */}
                    {activeTab === 'overview' && (
                        <>
                            <p className="text-sm mb-6" style={{ color: textSecondary }}>
                                Bonjour {user?.name?.split(' ')[0]} 👋
                            </p>
                            <div className="grid grid-cols-4 gap-4 mb-6">
                                {[
                                    { n: formations.length, l: 'Filières', i: '📚', c: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
                                    { n: totalStudents, l: 'Étudiants', i: '👥', c: '#22c55e', bg: 'rgba(34,197,94,0.1)' },
                                    { n: formations.reduce((a, f) => a + (Number(f.cours_count) || 0), 0), l: 'Cours', i: '📖', c: '#a855f7', bg: 'rgba(168,85,247,0.1)' },
                                    { n: '4.8 ⭐', l: 'Note moy.', i: '🏆', c: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
                                ].map((s, i) => (
                                    <div key={i} className="rounded-xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                                        <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg mb-3" style={{ background: s.bg }}>{s.i}</div>
                                        <div className="text-xl font-semibold mb-0.5" style={{ color: s.c }}>{s.n}</div>
                                        <div className="text-xs" style={{ color: textSecondary }}>{s.l}</div>
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-2 gap-5 mb-5">
                                <div className="rounded-xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                                    <h3 className="text-sm font-semibold mb-4" style={{ color: textPrimary }}>📊 Étudiants par filière</h3>
                                    {formations.length === 0 ? (
                                        <p className="text-sm text-center py-6" style={{ color: textSecondary }}>Aucune filière</p>
                                    ) : (
                                        <div className="space-y-3">
                                            {formations.map((f) => {
                                                const max = Math.max(...formations.map(x => Number(x.students_count) || 0), 1);
                                                const pct = Math.round(((Number(f.students_count) || 0) / max) * 100);
                                                return (
                                                    <div key={f.id}>
                                                        <div className="flex justify-between text-xs mb-1" style={{ color: textSecondary }}>
                                                            <span className="truncate max-w-36">{f.title}</span>
                                                            <span style={{ color: '#3b82f6' }}>{f.students_count || 0}</span>
                                                        </div>
                                                        <div className="h-1.5 rounded-full" style={{ background: dark ? 'rgba(255,255,255,0.06)' : '#f0ede6' }}>
                                                            <div className="h-1.5 rounded-full transition-all duration-700"
                                                                style={{ width: `${pct || 5}%`, background: '#3b82f6' }}></div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>

                                <div className="rounded-xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                                    <h3 className="text-sm font-semibold mb-4" style={{ color: textPrimary }}>🏆 Top filières</h3>
                                    <div className="space-y-2">
                                        {[...formations].sort((a, b) => (Number(b.students_count) || 0) - (Number(a.students_count) || 0)).map((f, i) => (
                                            <div key={f.id} onClick={() => navigate(`/formations/${f.id}`)}
                                                className="flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition"
                                                style={{ background: dark ? 'rgba(255,255,255,0.03)' : '#f7f6f4' }}
                                                onMouseEnter={e => e.currentTarget.style.background = dark ? 'rgba(255,255,255,0.06)' : '#f0ede6'}
                                                onMouseLeave={e => e.currentTarget.style.background = dark ? 'rgba(255,255,255,0.03)' : '#f7f6f4'}>
                                                <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold text-white flex-shrink-0"
                                                    style={{ background: ['#f59e0b', '#94a3b8', '#cd7c2e'][i] || '#3b82f6' }}>
                                                    {i + 1}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-xs font-medium truncate" style={{ color: textPrimary }}>{f.title}</div>
                                                    <div className="text-xs" style={{ color: textSecondary }}>{f.students_count || 0} étudiants</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                                <h3 className="text-sm font-semibold mb-4" style={{ color: textPrimary }}>⚡ Actions rapides</h3>
                                <div className="grid grid-cols-4 gap-3">
                                    {[
                                        { icon: '📚', label: 'Nouvelle filière', action: () => navigate('/create-formation'), c: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
                                        { icon: '👁️', label: 'Voir filières', action: () => navigate('/formations'), c: '#22c55e', bg: 'rgba(34,197,94,0.1)' },
                                        { icon: '👥', label: 'Étudiants', action: () => setActiveTab('etudiants'), c: '#a855f7', bg: 'rgba(168,85,247,0.1)' },
                                        { icon: '👤', label: 'Mon profil', action: () => navigate('/profile'), c: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
                                    ].map((a, i) => (
                                        <button key={i} onClick={a.action}
                                            className="flex flex-col items-center gap-2 p-4 rounded-xl transition hover:-translate-y-0.5"
                                            style={{ background: a.bg, border: `1px solid ${border}` }}>
                                            <span className="text-2xl">{a.icon}</span>
                                            <span className="text-xs font-medium" style={{ color: a.c }}>{a.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}

                    {/* FILIERES */}
                    {activeTab === 'filieres' && (
                        <>
                            {loading ? (
                                <div className="space-y-3">
                                    {[...Array(3)].map((_, i) => (
                                        <div key={i} className="rounded-xl h-20 animate-pulse" style={{ background: cardBg, border: `1px solid ${border}` }}></div>
                                    ))}
                                </div>
                            ) : formations.length === 0 ? (
                                <div className="text-center py-20 rounded-xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
                                    <div className="text-5xl mb-4">📭</div>
                                    <p className="mb-5" style={{ color: textSecondary }}>Aucune filière créée</p>
                                    <button onClick={() => navigate('/create-formation')}
                                        className="text-white px-6 py-2 rounded-lg text-sm font-semibold"
                                        style={{ background: '#3b82f6' }}>
                                        Créer ma première filière
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {formations.map((f) => (
                                        <div key={f.id} className="rounded-xl p-4 flex items-center gap-4"
                                            style={{ background: cardBg, border: `1px solid ${border}` }}>
                                            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
                                                style={{ background: 'rgba(59,130,246,0.1)' }}>🎓</div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-sm font-medium truncate" style={{ color: textPrimary }}>{f.title}</div>
                                                <div className="text-xs mt-0.5" style={{ color: textSecondary }}>
                                                    {f.level} • {f.category} • 👥 {f.students_count || 0} • ⭐ {f.avg_rating ? Number(f.avg_rating).toFixed(1) : 'N/A'}
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => navigate(`/formations/${f.id}`)}
                                                    className="text-xs px-3 py-1.5 rounded-lg"
                                                    style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>
                                                    Voir
                                                </button>
                                                <button onClick={() => navigate(`/create-cours/${f.id}`)}
                                                    className="text-xs px-3 py-1.5 rounded-lg"
                                                    style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e' }}>
                                                    + Cours
                                                </button>
                                                <button onClick={() => setDeleteId(f.id)}
                                                    className="text-xs px-3 py-1.5 rounded-lg"
                                                    style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>
                                                    🗑️
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}

                    {/* ETUDIANTS */}
                    {activeTab === 'etudiants' && (
                        <>
                            {totalStudents === 0 ? (
                                <div className="text-center py-20 rounded-xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
                                    <div className="text-5xl mb-4">👥</div>
                                    <p style={{ color: textSecondary }}>Aucun étudiant inscrit</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {formations.filter(f => Number(f.students_count) > 0).map((f) => (
                                        <div key={f.id} className="rounded-xl overflow-hidden" style={{ background: cardBg, border: `1px solid ${border}` }}>
                                            <div className="px-5 py-3 flex items-center gap-3"
                                                style={{ background: dark ? 'rgba(59,130,246,0.05)' : '#eff6ff', borderBottom: `1px solid ${border}` }}>
                                                <span>🎓</span>
                                                <span className="font-medium text-sm flex-1" style={{ color: '#3b82f6' }}>{f.title}</span>
                                                <span className="text-xs px-2 py-0.5 rounded-full"
                                                    style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>
                                                    {f.students_count} étudiant{f.students_count > 1 ? 's' : ''}
                                                </span>
                                            </div>
                                            <div className="p-4 grid grid-cols-4 gap-2">
                                                {[...Array(Math.min(Number(f.students_count) || 0, 8))].map((_, j) => (
                                                    <div key={j} className="flex items-center gap-2 p-2 rounded-lg"
                                                        style={{ background: dark ? 'rgba(255,255,255,0.03)' : '#f7f6f4', border: `1px solid ${border}` }}>
                                                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0"
                                                            style={{ background: `hsl(${j * 45 + 200}, 65%, 50%)` }}>
                                                            {String.fromCharCode(65 + j)}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="text-xs font-medium truncate" style={{ color: textPrimary }}>Étudiant {j + 1}</div>
                                                            <div className="text-xs" style={{ color: '#22c55e' }}>✓ Inscrit</div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}

                    {/* STATS */}
                    {activeTab === 'stats' && (
                        <div className="space-y-5">
                            <div className="grid grid-cols-2 gap-5">
                                <div className="rounded-xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                                    <h3 className="text-sm font-semibold mb-4" style={{ color: textPrimary }}>📈 Taux d'inscription</h3>
                                    <div className="space-y-4">
                                        {formations.map((f) => {
                                            const max = Math.max(...formations.map(x => Number(x.students_count) || 0), 1);
                                            const pct = Math.round(((Number(f.students_count) || 0) / max) * 100);
                                            return (
                                                <div key={f.id}>
                                                    <div className="flex justify-between text-xs mb-1.5">
                                                        <span className="truncate max-w-40" style={{ color: textPrimary }}>{f.title}</span>
                                                        <span style={{ color: '#3b82f6' }}>{pct}%</span>
                                                    </div>
                                                    <div className="h-2 rounded-full" style={{ background: dark ? 'rgba(255,255,255,0.06)' : '#f0ede6' }}>
                                                        <div className="h-2 rounded-full transition-all duration-700"
                                                            style={{ width: `${pct || 5}%`, background: '#3b82f6' }}></div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                                <div className="rounded-xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                                    <h3 className="text-sm font-semibold mb-4" style={{ color: textPrimary }}>📋 Résumé</h3>
                                    <div className="space-y-3">
                                        {[
                                            { label: 'Total filières', value: formations.length, c: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
                                            { label: 'Total étudiants', value: totalStudents, c: '#22c55e', bg: 'rgba(34,197,94,0.1)' },
                                            { label: 'Note moyenne', value: '4.8 / 5', c: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
                                        ].map((s, i) => (
                                            <div key={i} className="flex items-center gap-3 p-3 rounded-lg" style={{ background: s.bg }}>
                                                <div className="text-sm font-semibold flex-1" style={{ color: textSecondary }}>{s.label}</div>
                                                <div className="font-semibold text-sm" style={{ color: s.c }}>{s.value}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL DELETE */}
            {deleteId && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
                    <div className="rounded-xl p-6 max-w-sm w-full" style={{ background: cardBg, border: `1px solid ${border}` }}>
                        <div className="text-4xl text-center mb-4">🗑️</div>
                        <h3 className="text-base font-semibold text-center mb-2" style={{ color: textPrimary }}>Supprimer la filière?</h3>
                        <p className="text-sm text-center mb-5" style={{ color: textSecondary }}>Cette action est irréversible.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteId(null)}
                                className="flex-1 py-2.5 rounded-lg text-sm font-medium transition"
                                style={{ background: dark ? 'rgba(255,255,255,0.05)' : '#f7f6f4', color: textSecondary }}>
                                Annuler
                            </button>
                            <button onClick={() => handleDelete(deleteId)}
                                className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white transition"
                                style={{ background: '#ef4444' }}>
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}