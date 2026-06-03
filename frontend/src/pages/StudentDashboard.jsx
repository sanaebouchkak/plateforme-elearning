import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import API from '../api/axios';

export default function StudentDashboard() {
    const { user, logout } = useAuth();
    const { dark } = useTheme();
    const navigate = useNavigate();
    const [formations, setFormations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [progressData, setProgressData] = useState({});
    const [enrolledIds, setEnrolledIds] = useState([]);

    const bg = dark ? '#080f1c' : '#f7f6f4';
    const cardBg = dark ? '#0d1829' : '#ffffff';
    const sidebarBg = dark ? '#0A1628' : '#ffffff';
    const border = dark ? 'rgba(255,255,255,0.07)' : '#e8e6e1';
    const textPrimary = dark ? '#ffffff' : '#111111';
    const textSecondary = dark ? 'rgba(255,255,255,0.4)' : '#6b7280';

    useEffect(() => {
        if (!user) return navigate('/login');

        API.get('/formations').then(async res => {
            const allFormations = res.data;
            setFormations(allFormations);

            const progressMap = {};
            const enrolled = [];

            await Promise.all(allFormations.map(async (f) => {
                try {
                    // katcheck enrollment
                    const enrollRes = await API.get(`/formations/${f.id}/is-enrolled`);
                    if (enrollRes.data.enrolled) {
                        enrolled.push(f.id);

                        // katjib progress mn DB
                        const progRes = await API.get(`/cours/formation/${f.id}/progress`);
                        const completedIds = progRes.data.completedIds || [];

                        // total cours mn cours_count (zidnaha f backend)
                        const total = Number(f.cours_count) || 0;

                        progressMap[f.id] = {
                            completed: completedIds.length,
                            total: total,
                            percent: total > 0 ? Math.round((completedIds.length / total) * 100) : 0
                        };
                    }
                } catch (e) {}
            }));

            setEnrolledIds(enrolled);
            setProgressData(progressMap);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, [user]);

    // formations li student inscrit fihom
    const myFormations = formations.filter(f => enrolledIds.includes(f.id));

    // total cours complétés
    const totalCompleted = Object.values(progressData).reduce((a, p) => a + p.completed, 0);

    // certificats - formations 100% complétées
    const certificates = myFormations.filter(f => progressData[f.id]?.percent === 100);

    const tabs = [
        { id: 'overview', icon: '🏠', label: 'Accueil' },
        { id: 'formations', icon: '📚', label: 'Mes filières', badge: myFormations.length },
        { id: 'progress', icon: '📊', label: 'Progression' },
        { id: 'certificates', icon: '🏅', label: 'Certificats', badge: certificates.length },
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
                        <span className="text-xs" style={{ color: '#3b82f6' }}>Étudiant</span>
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
                            {t.badge !== undefined && t.badge > 0 && (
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

            {/* CONTENT */}
            <div className="flex-1 p-8 overflow-auto">

                {/* OVERVIEW */}
                {activeTab === 'overview' && (
                    <>
                        <div className="mb-6">
                            <h2 className="text-xl font-semibold mb-1" style={{ color: textPrimary }}>
                                Bonjour {user?.name?.split(' ')[0]} 👋
                            </h2>
                            <p className="text-sm" style={{ color: textSecondary }}>Continuez votre apprentissage</p>
                        </div>

                        {/* stats cards dynamiques */}
                        <div className="grid grid-cols-3 gap-4 mb-6">
                            {[
                                { n: myFormations.length, l: 'Filières inscrites', i: '📚', c: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
                                { n: totalCompleted, l: 'Cours complétés', i: '✅', c: '#22c55e', bg: 'rgba(34,197,94,0.1)' },
                                { n: certificates.length, l: 'Certificats', i: '🏅', c: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
                            ].map((s, i) => (
                                <div key={i} className="rounded-xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                                    <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg mb-3" style={{ background: s.bg }}>{s.i}</div>
                                    <div className="text-xl font-semibold mb-0.5" style={{ color: s.c }}>{s.n}</div>
                                    <div className="text-xs" style={{ color: textSecondary }}>{s.l}</div>
                                </div>
                            ))}
                        </div>

                        {/* mes formations avec progress bar */}
                        {myFormations.length > 0 && (
                            <div className="rounded-xl p-5 mb-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-sm font-semibold" style={{ color: textPrimary }}>📚 Mes filières en cours</h3>
                                    <button onClick={() => setActiveTab('formations')}
                                        className="text-xs font-medium hover:underline" style={{ color: '#3b82f6' }}>
                                        Voir tout →
                                    </button>
                                </div>
                                <div className="space-y-3">
                                    {myFormations.slice(0, 3).map(f => {
                                        const prog = progressData[f.id];
                                        return (
                                            <div key={f.id} onClick={() => navigate(`/formations/${f.id}`)}
                                                className="cursor-pointer p-3 rounded-lg transition"
                                                style={{ background: dark ? 'rgba(255,255,255,0.03)' : '#f7f6f4' }}
                                                onMouseEnter={e => e.currentTarget.style.background = dark ? 'rgba(255,255,255,0.06)' : '#f0ede6'}
                                                onMouseLeave={e => e.currentTarget.style.background = dark ? 'rgba(255,255,255,0.03)' : '#f7f6f4'}>
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="text-sm font-medium truncate max-w-xs" style={{ color: textPrimary }}>{f.title}</span>
                                                    <span className="text-xs font-semibold ml-2" style={{ color: '#3b82f6' }}>{prog?.percent || 0}%</span>
                                                </div>
                                                <div className="h-1.5 rounded-full" style={{ background: dark ? 'rgba(255,255,255,0.08)' : '#e8e6e1' }}>
                                                    <div className="h-1.5 rounded-full transition-all duration-500"
                                                        style={{ width: `${prog?.percent || 0}%`, background: prog?.percent === 100 ? '#22c55e' : '#3b82f6' }}></div>
                                                </div>
                                                <div className="text-xs mt-1" style={{ color: textSecondary }}>
                                                    {prog?.completed || 0} / {prog?.total || 0} cours
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* actions rapides */}
                        <div className="grid grid-cols-2 gap-4">
                            <button onClick={() => navigate('/formations')}
                                className="rounded-xl p-5 text-left transition hover:-translate-y-0.5"
                                style={{ background: cardBg, border: `1px solid ${border}` }}>
                                <div className="text-2xl mb-2">📚</div>
                                <div className="text-sm font-medium" style={{ color: textPrimary }}>Explorer les filières</div>
                                <div className="text-xs mt-1" style={{ color: textSecondary }}>Découvrez toutes les formations</div>
                            </button>
                            <button onClick={() => navigate('/profile')}
                                className="rounded-xl p-5 text-left transition hover:-translate-y-0.5"
                                style={{ background: cardBg, border: `1px solid ${border}` }}>
                                <div className="text-2xl mb-2">👤</div>
                                <div className="text-sm font-medium" style={{ color: textPrimary }}>Mon profil</div>
                                <div className="text-xs mt-1" style={{ color: textSecondary }}>Gérez vos informations</div>
                            </button>
                        </div>
                    </>
                )}

                {/* MES FORMATIONS */}
                {activeTab === 'formations' && (
                    <>
                        <div className="mb-5">
                            <h2 className="text-xl font-semibold mb-1" style={{ color: textPrimary }}>Mes filières</h2>
                            <p className="text-sm" style={{ color: textSecondary }}>{myFormations.length} inscriptions</p>
                        </div>
                        {myFormations.length === 0 ? (
                            <div className="text-center py-20 rounded-xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
                                <div className="text-5xl mb-4">📭</div>
                                <p className="mb-5" style={{ color: textSecondary }}>Aucune filière inscrite</p>
                                <button onClick={() => navigate('/formations')}
                                    className="text-white px-6 py-2 rounded-lg text-sm font-semibold"
                                    style={{ background: '#3b82f6' }}>
                                    Explorer les filières
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {myFormations.map(f => {
                                    const prog = progressData[f.id];
                                    return (
                                        <div key={f.id} onClick={() => navigate(`/formations/${f.id}`)}
                                            className="rounded-xl p-4 flex items-center gap-4 cursor-pointer transition hover:-translate-y-0.5"
                                            style={{ background: cardBg, border: `1px solid ${border}` }}>
                                            <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                                                style={{ background: 'rgba(59,130,246,0.1)' }}>💻</div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-sm font-medium truncate mb-1" style={{ color: textPrimary }}>{f.title}</div>
                                                <div className="h-1.5 rounded-full mb-1" style={{ background: dark ? 'rgba(255,255,255,0.08)' : '#e8e6e1' }}>
                                                    <div className="h-1.5 rounded-full"
                                                        style={{ width: `${prog?.percent || 0}%`, background: prog?.percent === 100 ? '#22c55e' : '#3b82f6' }}></div>
                                                </div>
                                                <div className="text-xs" style={{ color: textSecondary }}>
                                                    {prog?.completed || 0}/{prog?.total || 0} cours • {prog?.percent || 0}%
                                                </div>
                                            </div>
                                            {prog?.percent === 100 && (
                                                <span className="text-xs px-2 py-1 rounded-full font-medium"
                                                    style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b' }}>
                                                    🏅 Complété
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}

                {/* PROGRESSION */}
                {activeTab === 'progress' && (
                    <>
                        <div className="mb-5">
                            <h2 className="text-xl font-semibold mb-1" style={{ color: textPrimary }}>Ma progression</h2>
                            <p className="text-sm" style={{ color: textSecondary }}>{totalCompleted} cours complétés au total</p>
                        </div>
                        {myFormations.length === 0 ? (
                            <div className="text-center py-20 rounded-xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
                                <div className="text-5xl mb-4">📊</div>
                                <p className="mb-5" style={{ color: textSecondary }}>Inscrivez-vous à des filières pour suivre votre progression</p>
                                <button onClick={() => navigate('/formations')}
                                    className="text-white px-6 py-2 rounded-lg text-sm font-semibold"
                                    style={{ background: '#3b82f6' }}>
                                    Explorer les filières
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {myFormations.map(f => {
                                    const prog = progressData[f.id];
                                    return (
                                        <div key={f.id} className="rounded-xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                                            <div className="flex justify-between items-center mb-3">
                                                <span className="text-sm font-medium" style={{ color: textPrimary }}>{f.title}</span>
                                                <span className="text-sm font-semibold" style={{ color: prog?.percent === 100 ? '#22c55e' : '#3b82f6' }}>
                                                    {prog?.percent || 0}%
                                                </span>
                                            </div>
                                            <div className="h-2 rounded-full mb-2" style={{ background: dark ? 'rgba(255,255,255,0.08)' : '#e8e6e1' }}>
                                                <div className="h-2 rounded-full transition-all duration-700"
                                                    style={{ width: `${prog?.percent || 0}%`, background: prog?.percent === 100 ? '#22c55e' : '#3b82f6' }}></div>
                                            </div>
                                            <div className="flex justify-between text-xs" style={{ color: textSecondary }}>
                                                <span>{prog?.completed || 0} / {prog?.total || 0} cours complétés</span>
                                                {prog?.percent === 100 && <span style={{ color: '#22c55e' }}>✅ Formation complète!</span>}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}

                {/* CERTIFICATS */}
                {activeTab === 'certificates' && (
                    <>
                        <div className="mb-5">
                            <h2 className="text-xl font-semibold mb-1" style={{ color: textPrimary }}>Mes certificats</h2>
                            <p className="text-sm" style={{ color: textSecondary }}>
                                {certificates.length} certificat{certificates.length > 1 ? 's' : ''} obtenu{certificates.length > 1 ? 's' : ''}
                            </p>
                        </div>
                        {certificates.length === 0 ? (
                            <div className="text-center py-20 rounded-xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
                                <div className="text-5xl mb-4">🏅</div>
                                <p className="mb-2 font-medium" style={{ color: textPrimary }}>Aucun certificat encore</p>
                                <p className="text-sm mb-5" style={{ color: textSecondary }}>Complétez 100% d'une filière pour obtenir votre certificat</p>
                                <button onClick={() => navigate('/formations')}
                                    className="text-white px-6 py-2 rounded-lg text-sm font-semibold"
                                    style={{ background: '#3b82f6' }}>
                                    Voir mes filières
                                </button>
                            </div>
                        ) : (
                            <div className="grid md:grid-cols-2 gap-4">
                                {certificates.map(f => (
                                    <div key={f.id} className="rounded-xl p-5"
                                        style={{ background: cardBg, border: '1px solid rgba(245,158,11,0.3)' }}>
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                                                style={{ background: 'rgba(245,158,11,0.1)' }}>🏅</div>
                                            <div>
                                                <div className="text-sm font-semibold" style={{ color: textPrimary }}>{f.title}</div>
                                                <div className="text-xs" style={{ color: '#f59e0b' }}>100% complété ✅</div>
                                            </div>
                                        </div>
                                        <div className="text-xs mb-4" style={{ color: textSecondary }}>
                                            {f.level} • {f.category} • 👨‍🏫 {f.professor_name}
                                        </div>
                                        <button onClick={() => navigate(`/certificate/${f.id}`)}
                                            className="w-full py-2 rounded-lg text-sm font-semibold text-white transition"
                                            style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                                            🏅 Voir le certificat
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}