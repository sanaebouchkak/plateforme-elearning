import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import API from '../api/axios';

export default function Formations() {
    // =============================
    // STATE
    // =============================
    const [formations, setFormations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [cat, setCat] = useState('Tous');
    const [level, setLevel] = useState('Tous');
    const { dark } = useTheme();
    const navigate = useNavigate();

    // =============================
    // FETCH FORMATIONS mn DB
    // =============================
    useEffect(() => {
        API.get('/formations')
            .then(res => { setFormations(res.data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    // =============================
    // FILTERS
    // =============================
    const categories = ['Tous', ...new Set(formations.map(f => f.category).filter(Boolean))];
    const levels = ['Tous', ...new Set(formations.map(f => f.level).filter(Boolean))];

    const filtered = formations.filter(f =>
        (cat === 'Tous' || f.category === cat) &&
        (level === 'Tous' || f.level === level) &&
        f.title.toLowerCase().includes(search.toLowerCase())
    );

    // =============================
    // COULEURS - dark/light mode
    // =============================
    const bg = dark ? '#080f1c' : '#f7f6f4';
    const cardBg = dark ? '#0d1829' : '#ffffff';
    const border = dark ? 'rgba(255,255,255,0.07)' : '#e8e6e1';
    const textPrimary = dark ? '#ffffff' : '#111111';
    const textSecondary = dark ? 'rgba(255,255,255,0.4)' : '#6b7280';
    const inputBg = dark ? '#0d1829' : '#ffffff';

    return (
        <div className="min-h-screen transition-colors duration-300" style={{ background: bg }}>
            <div className="max-w-5xl mx-auto px-6 py-12">

                {/* ===========================
                    HEADER
                =========================== */}
                <div className="mb-8">
                    <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#3b82f6' }}>Catalogue</p>
                    <h2 className="text-2xl font-semibold mb-1" style={{ color: textPrimary }}>Toutes les filières</h2>
                    <p className="text-sm" style={{ color: textSecondary }}>
                        {filtered.length} filière{filtered.length > 1 ? 's' : ''} disponible{filtered.length > 1 ? 's' : ''}
                    </p>
                </div>

                {/* ===========================
                    SEARCH BAR
                =========================== */}
                <div className="relative mb-4">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm" style={{ color: textSecondary }}>🔍</span>
                    <input
                        className="w-full rounded-lg py-3 pl-10 pr-4 text-sm outline-none transition-all"
                        style={{ background: inputBg, border: `1px solid ${border}`, color: textPrimary }}
                        placeholder="Rechercher une filière..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                {/* ===========================
                    FILTER PAR CATEGORY
                =========================== */}
                <div className="flex gap-2 mb-3 flex-wrap items-center">
                    <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: textSecondary }}>Catégorie :</span>
                    {categories.map(c => (
                        <button key={c} onClick={() => setCat(c)}
                            className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                            style={{
                                background: cat === c ? '#3b82f6' : inputBg,
                                color: cat === c ? '#ffffff' : textSecondary,
                                border: `1px solid ${cat === c ? '#3b82f6' : border}`
                            }}>
                            {c}
                        </button>
                    ))}
                </div>

                {/* ===========================
                    FILTER PAR LEVEL
                =========================== */}
                <div className="flex gap-2 mb-8 flex-wrap items-center">
                    <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: textSecondary }}>Niveau :</span>
                    {levels.map(l => (
                        <button key={l} onClick={() => setLevel(l)}
                            className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                            style={{
                                background: level === l ? '#1e3a5f' : inputBg,
                                color: level === l ? '#60a5fa' : textSecondary,
                                border: `1px solid ${level === l ? '#3b82f6' : border}`
                            }}>
                            {l}
                        </button>
                    ))}
                </div>

                {/* ===========================
                    LISTE FORMATIONS
                    cards horizontales
                =========================== */}
                {loading ? (
                    // skeleton loading
                    <div className="flex flex-col gap-4">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="rounded-xl overflow-hidden flex animate-pulse"
                                style={{ background: cardBg, border: `1px solid ${border}` }}>
                                <div className="w-32 h-24" style={{ background: dark ? 'rgba(255,255,255,0.05)' : '#f0f0f0' }}></div>
                                <div className="flex-1 p-4 space-y-2">
                                    <div className="h-3 rounded w-1/4" style={{ background: dark ? 'rgba(255,255,255,0.05)' : '#f0f0f0' }}></div>
                                    <div className="h-4 rounded w-2/3" style={{ background: dark ? 'rgba(255,255,255,0.05)' : '#f0f0f0' }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filtered.length === 0 ? (
                    // aucun résultat
                    <div className="text-center py-20">
                        <div className="text-5xl mb-4">🔍</div>
                        <p className="text-lg mb-4" style={{ color: textSecondary }}>Aucune filière trouvée</p>
                        <button onClick={() => { setSearch(''); setCat('Tous'); setLevel('Tous'); }}
                            className="text-sm font-medium hover:underline" style={{ color: '#3b82f6' }}>
                            Réinitialiser les filtres
                        </button>
                    </div>
                ) : (
                    // liste des formations - cards horizontales
                    <div className="flex flex-col gap-4">
                        {filtered.map((f) => (
                            <div key={f.id}
                                onClick={() => navigate(`/formations/${f.id}`)}
                                className="rounded-xl overflow-hidden flex cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
                                style={{ background: cardBg, border: `1px solid ${border}` }}
                                onMouseEnter={e => e.currentTarget.style.borderColor = '#3b82f6'}
                                onMouseLeave={e => e.currentTarget.style.borderColor = border}>

                                {/* thumbnail f jiha lisar */}
                                <div className="w-36 min-w-36 flex items-center justify-center text-4xl overflow-hidden"
                                    style={{ background: dark ? 'rgba(59,130,246,0.08)' : '#eff6ff' }}>
                                    {f.thumbnail
                                        ? <img src={`http://localhost:5000/uploads/${f.thumbnail}`} className="w-full h-full object-cover" alt={f.title} />
                                        : '💻'}
                                </div>

                                {/* content f jiha limin */}
                                <div className="flex-1 p-4 flex flex-col justify-between">
                                    <div>
                                        {/* badges level w category */}
                                        <div className="flex gap-2 mb-2">
                                            <span className="text-xs px-2 py-1 rounded-full font-medium"
                                                style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>
                                                {f.level}
                                            </span>
                                            {f.category && (
                                                <span className="text-xs px-2 py-1 rounded-full"
                                                    style={{ background: dark ? 'rgba(255,255,255,0.05)' : '#f7f6f4', color: textSecondary }}>
                                                    {f.category}
                                                </span>
                                            )}
                                        </div>

                                        {/* titre */}
                                        <h3 className="font-medium text-sm mb-1" style={{ color: textPrimary }}>{f.title}</h3>

                                        {/* description courte */}
                                        {f.description && (
                                            <p className="text-xs leading-relaxed line-clamp-2" style={{ color: textSecondary }}>
                                                {f.description}
                                            </p>
                                        )}
                                    </div>

                                    {/* footer: stats w bouton */}
                                    <div className="flex items-center gap-4 mt-3 pt-3"
                                        style={{ borderTop: `1px solid ${border}` }}>
                                        {/* instructor avatar */}
                                        <div className="flex items-center gap-2">
                                            <div className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
                                                style={{ background: '#3b82f6', color: '#ffffff' }}>
                                                {f.professor_name?.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="text-xs" style={{ color: textSecondary }}>{f.professor_name}</span>
                                        </div>

                                        {/* stats */}
                                        <span className="text-xs" style={{ color: textSecondary }}>👥 {f.students_count || 0}</span>
                                        <span className="text-xs" style={{ color: textSecondary }}>⭐ {f.avg_rating ? Number(f.avg_rating).toFixed(1) : 'N/A'}</span>

                                        {/* bouton voir */}
                                        <button className="ml-auto text-xs font-medium px-4 py-1.5 rounded-lg text-white transition"
                                            style={{ background: '#3b82f6' }}>
                                            Voir la filière
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}