import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import API from '../api/axios';

const injectStyles = () => {
    if (document.getElementById('formations-styles')) return;

    const s = document.createElement('style');
    s.id = 'formations-styles';
    s.textContent = `
@import url('https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;500;600;700&family=Source+Serif+4:wght@600;700&display=swap');

.fp {
    font-family: 'Source Sans 3', system-ui, sans-serif;
    background: #f5f7fa;
}

/* TOP BAR */
.fp h1 {
    font-family: 'Source Serif 4', serif;
}

/* SEARCH (Coursera style) */
.fp-search {
    width: 100%;
    padding: 12px 16px 12px 44px;
    border-radius: 6px;
    border: 1px solid #d1d7dc;
    background: #fff;
    font-size: 14px;
    outline: none;
    transition: 0.2s;
}
.fp-search:focus {
    border-color: #0056d2;
    box-shadow: 0 0 0 3px rgba(0,86,210,0.12);
}

/* PILLS (filters) */
.fp-pill {
    padding: 7px 14px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid #d1d7dc;
    background: #fff;
    color: #1f1f1f;
    transition: all 0.2s ease;
}
.fp-pill:hover {
    border-color: #0056d2;
    color: #0056d2;
    transform: translateY(-1px);
}

/* ACTIVE FILTER */
.fp-pill-active {
    background: #0056d2;
    color: #fff;
    border-color: #0056d2;
}

/* CARD (Coursera style) */
.fp-card {
    background: #fff;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid #e8eef4;
    cursor: pointer;
    transition: all 0.25s ease;
}
.fp-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 30px rgba(0,0,0,0.10);
}

/* IMAGE */
.fp-card img {
    transition: transform 0.3s ease;
}
.fp-card:hover img {
    transform: scale(1.03);
}

/* CTA (Coursera blue button) */
.fp-cta {
    padding: 9px 14px;
    border-radius: 6px;
    border: none;
    background: #0056d2;
    color: white;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: 0.2s;
}
.fp-cta:hover {
    background: #0041a8;
}

/* RESET */
.fp-reset {
    font-size: 13px;
    color: #0056d2;
    background: none;
    border: none;
    cursor: pointer;
    font-weight: 600;
}

/* ANIMATION Coursera */
@keyframes fadeUp {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}
.fp-in {
    animation: fadeUp 0.35s ease forwards;
}

/* SKELETON Coursera */
.fp-sk {
    background: linear-gradient(90deg,#eee,#f5f5f5,#eee);
    background-size: 200% 100%;
    animation: shimmer 1.3s infinite;
}
@keyframes shimmer {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
}

/* BADGE LEVEL */
.level-badge {
    position: absolute;
    top: 10px;
    left: 10px;
    background: #fff;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    border: 1px solid #d1d7dc;
}
`;
    document.head.appendChild(s);
};

const LEVEL_META = {
    'Débutant':      { bg: '#e8f5e9', color: '#2e7d32', dot: '#43a047' },
    'Intermédiaire': { bg: '#fff8e1', color: '#e65100', dot: '#fb8c00' },
    'Avancé':        { bg: '#fce4ec', color: '#b71c1c', dot: '#e53935' },
};

export default function Formations() {
    const [formations, setFormations] = useState([]);
    const [loading, setLoading]       = useState(true);
    const [search, setSearch]         = useState('');
    const [cat, setCat]               = useState('Tous');
    const [level, setLevel]           = useState('Tous');
    const { dark }                    = useTheme();
    const navigate                    = useNavigate();

    useEffect(() => {
        injectStyles();
        API.get('/formations')
            .then(res => { setFormations(res.data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    const categories = ['Tous', ...new Set(formations.map(f => f.category).filter(Boolean))];
    const levels     = ['Tous', ...new Set(formations.map(f => f.level).filter(Boolean))];
    const filtered   = formations.filter(f =>
        (cat   === 'Tous' || f.category === cat) &&
        (level === 'Tous' || f.level    === level) &&
        f.title.toLowerCase().includes(search.toLowerCase())
    );

    /* ── tokens ── */
    const bg      = dark ? '#1c1d1f' : '#f7f7f7';
    const bgCard  = dark ? '#2d2f31' : '#ffffff';
    const bgInput = dark ? '#2d2f31' : '#ffffff';
    const border  = dark ? 'rgba(255,255,255,0.1)' : '#d1d7dc';
    const txt1    = dark ? '#f7f7f7'  : '#1c1d1f';
    const txt2    = dark ? '#a6adb4'  : '#5a5f67';
    const txt3    = dark ? '#6a6f73'  : '#6a6f73';
    const bgBand  = dark ? '#2d2f31'  : '#ffffff';
    const skeleBg = dark ? 'rgba(255,255,255,0.06)' : '#ebebeb';
    const accent  = '#0056d2';

    return (
        <div className="fp" style={{ background: bg, minHeight: '100vh' }}>

            {/* ── TOP BAND (style Coursera header de page) ── */}
            <div style={{
                background: bgBand,
                borderBottom: `1px solid ${border}`,
                padding: '32px 0 0',
            }}>
                <div style={{ maxWidth: '1140px', margin: '0 auto', padding: '0 24px' }}>

                  

                    {/* Title */}
                    <h1 style={{
                        fontFamily: "'Source Serif 4', Georgia, serif",
                        fontSize: '2rem', fontWeight: 700,
                        color: txt1, letterSpacing: '-0.02em',
                        marginBottom: '4px',
                    }}>
                        Toutes les filières
                    </h1>
                    <p style={{ fontSize: '14px', color: txt2, marginBottom: '24px' }}>
                        {loading ? '...' : `${filtered.length} filière${filtered.length !== 1 ? 's' : ''} disponible${filtered.length !== 1 ? 's' : ''}`}
                    </p>

                    {/* Search */}
                    <div style={{ position: 'relative', maxWidth: '620px', marginBottom: '24px' }}>
                        <span style={{
                            position: 'absolute', left: '14px', top: '50%',
                            transform: 'translateY(-50%)', color: txt3, fontSize: '16px', pointerEvents: 'none',
                        }}>🔍</span>
                        <input
                            className="fp-search"
                            style={{ background: bgInput, border: `1.5px solid ${border}`, color: txt1 }}
                            placeholder="Rechercher une filière..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    {/* Filter tabs — style Coursera "subject tabs" */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingBottom: '0' }}>
                        {categories.map(c => {
                            const active = cat === c;
                            return (
                                <button key={c} onClick={() => setCat(c)} className="fp-pill" style={{
                                    background:   active ? accent : 'transparent',
                                    color:        active ? '#fff' : txt2,
                                    borderColor:  active ? accent : border,
                                }}>
                                    {c}
                                </button>
                            );
                        })}
                    </div>

                    {/* Level filter */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px', paddingBottom: '16px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: txt3, alignSelf: 'center', marginRight: '4px' }}>
                            Niveau :
                        </span>
                        {levels.map(l => {
                            const active = level === l;
                            const m = LEVEL_META[l];
                            return (
                                <button key={l} onClick={() => setLevel(l)} className="fp-pill" style={
                                    active && m
                                        ? { background: m.bg, color: m.color, borderColor: m.dot }
                                        : {
                                            background: active ? accent : 'transparent',
                                            color: active ? '#fff' : txt2,
                                            borderColor: active ? accent : border,
                                        }
                                }>
                                    {m && active && (
                                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: m.dot, display: 'inline-block', marginRight: '6px', verticalAlign: 'middle' }} />
                                    )}
                                    {l}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* ── CONTENT ── */}
            <div style={{ maxWidth: '1140px', margin: '0 auto', padding: '32px 24px 60px' }}>

                {loading ? (
                    /* Skeleton */
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="fp-sk" style={{ borderRadius: '8px', overflow: 'hidden', background: bgCard, border: `1px solid ${border}` }}>
                                <div style={{ height: '160px', background: skeleBg }} />
                                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    <div style={{ height: '10px', width: '40%', borderRadius: '4px', background: skeleBg }} />
                                    <div style={{ height: '14px', width: '75%', borderRadius: '4px', background: skeleBg }} />
                                    <div style={{ height: '10px', width: '55%', borderRadius: '4px', background: skeleBg }} />
                                </div>
                            </div>
                        ))}
                    </div>

                ) : filtered.length === 0 ? (
                    /* Empty state */
                    <div style={{ textAlign: 'center', padding: '80px 0' }}>
                        <div style={{ fontSize: '3.5rem', marginBottom: '20px' }}>🔍</div>
                        <h2 style={{ fontSize: '20px', fontWeight: 700, color: txt1, marginBottom: '10px' }}>
                            Aucune filière trouvée
                        </h2>
                        <p style={{ fontSize: '14px', color: txt2, marginBottom: '24px' }}>
                            Essayez d'autres mots-clés ou réinitialisez les filtres.
                        </p>
                        <button className="fp-reset" onClick={() => { setSearch(''); setCat('Tous'); setLevel('Tous'); }}>
                            Réinitialiser les filtres
                        </button>
                    </div>

                ) : (
                    /* Grid cards — style Coursera */
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                        {filtered.map((f, idx) => {
                            const lm = LEVEL_META[f.level];
                            return (
                                <div key={f.id}
                                    className="fp-card fp-in"
                                    style={{
                                        background: bgCard,
                                        border: `1px solid ${border}`,
                                        opacity: 0,
                                        animationDelay: `${idx * 0.04}s`,
                                    }}
                                    onClick={() => navigate(`/formations/${f.id}`)}
                                >
                                    {/* Thumbnail */}
                                    <div style={{
                                        height: '160px', overflow: 'hidden',
                                        background: dark ? 'rgba(0,86,210,0.12)' : '#e8f0fc',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '3rem', position: 'relative',
                                    }}>
                                        {f.thumbnail
                                            ? <img src={`http://localhost:5000/uploads/${f.thumbnail}`}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt={f.title} />
                                            : '💻'}

                                        {/* Level badge sur l'image */}
                                        {f.level && lm && (
                                            <span style={{
                                                position: 'absolute', top: '12px', left: '12px',
                                                fontSize: '11px', fontWeight: 700, padding: '3px 10px',
                                                borderRadius: '20px', background: lm.bg, color: lm.color,
                                                letterSpacing: '0.03em',
                                            }}>{f.level}</span>
                                        )}
                                    </div>

                                    {/* Body */}
                                    <div style={{ padding: '16px 18px 18px' }}>

                                        {/* Category */}
                                        {f.category && (
                                            <p style={{
                                                fontSize: '12px', fontWeight: 700, color: accent,
                                                textTransform: 'uppercase', letterSpacing: '0.06em',
                                                marginBottom: '6px',
                                            }}>{f.category}</p>
                                        )}

                                        {/* Title */}
                                        <h3 style={{
                                            fontSize: '16px', fontWeight: 700, color: txt1,
                                            lineHeight: 1.35, marginBottom: '8px',
                                            letterSpacing: '-0.01em',
                                            display: '-webkit-box', WebkitLineClamp: 2,
                                            WebkitBoxOrient: 'vertical', overflow: 'hidden',
                                        }}>{f.title}</h3>

                                        {/* Description */}
                                        {f.description && (
                                            <p style={{
                                                fontSize: '13px', color: txt2, lineHeight: 1.5,
                                                marginBottom: '12px',
                                                display: '-webkit-box', WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical', overflow: 'hidden',
                                            }}>{f.description}</p>
                                        )}

                                        {/* Professor */}
                                        {f.professor_name && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                                                <div style={{
                                                    width: '24px', height: '24px', borderRadius: '50%',
                                                    background: accent,
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    fontSize: '11px', fontWeight: 800, color: '#fff', flexShrink: 0,
                                                }}>
                                                    {f.professor_name.charAt(0).toUpperCase()}
                                                </div>
                                                <span style={{ fontSize: '13px', color: txt2, fontWeight: 500 }}>
                                                    {f.professor_name}
                                                </span>
                                            </div>
                                        )}

                                        {/* Divider */}
                                        <div style={{ height: '1px', background: border, marginBottom: '12px' }} />

                                        {/* Footer stats + CTA */}
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#e65100' }}>
                                                        ⭐ {f.avg_rating ? Number(f.avg_rating).toFixed(1) : 'N/A'}
                                                    </span>
                                                    <span style={{ fontSize: '12px', color: txt3 }}>
                                                        ({f.students_count || 0} étudiants)
                                                    </span>
                                                </div>
                                            </div>
                                            <button className="fp-cta"
                                                onClick={e => { e.stopPropagation(); navigate(`/formations/${f.id}`); }}>
                                                S'inscrire
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}