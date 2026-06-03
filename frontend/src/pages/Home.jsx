import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function Home() {
    const navigate = useNavigate();
    const { dark } = useTheme();

    // =============================
    // FORMATIONS - katjib mn DB
    // =============================
    const [filieres, setFilieres] = useState([]);

    useEffect(() => {
        // katjib ghi awwal 3 formations (les plus récentes)
        API.get('/formations')
            .then(res => setFilieres(res.data.slice(0, 3)))
            .catch(() => {}); // ila fshel API ma katdir walo
    }, []);

    // =============================
    // FEATURES - statiques (mashi mn DB)
    // =============================
    const features = [
        { icon: '📚', title: 'Contenu structuré', desc: 'Cours organisés par filière et module pour un apprentissage progressif' },
        { icon: '📊', title: 'Suivi en temps réel', desc: 'Visualisez votre progression avec des indicateurs clairs et motivants' },
        { icon: '🏅', title: 'Certification reconnue', desc: 'Obtenez une attestation officielle à la fin de chaque filière' },
    ];

    // =============================
    // COULEURS - katbdlo m3a dark mode
    // =============================
    const bg = dark ? '#080f1c' : '#ffffff';           // background principal
    const bgAlt = dark ? '#0d1829' : '#f7f6f4';        // background sections alternées
    const border = dark ? 'rgba(255,255,255,0.07)' : '#e8e6e1'; // couleur bordures
    const textPrimary = dark ? '#ffffff' : '#111111';   // texte principal
    const textSecondary = dark ? 'rgba(255,255,255,0.4)' : '#6b7280'; // texte secondaire
    const cardBg = dark ? '#0d1829' : '#ffffff';        // background des cards

    return (
        <div style={{ background: bg }} className="transition-colors duration-300">

            {/* ===========================
                HERO - section principale
                dima navy mashi dark mode
            =========================== */}
            <div style={{ background: '#1e3a5f' }} className="relative overflow-hidden">

                {/* grid décorative f background */}
                <div className="absolute inset-0 opacity-5"
                    style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

                <div className="max-w-6xl mx-auto px-6 py-20 flex items-center gap-12 relative">

                    {/* --- HERO LEFT: titre w boutons --- */}
                    <div className="flex-1">

                        {/* badge fo9 */}
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs mb-6"
                            style={{ background: 'rgba(59,130,246,0.2)', border: '1px solid rgba(59,130,246,0.4)', color: '#93c5fd' }}>
                            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#93c5fd' }}></span>
                            Plateforme de Formation Professionnelle
                        </div>

                        {/* titre principal */}
                        <h1 className="text-4xl font-semibold text-white mb-5 leading-tight">
                            Maîtrisez les compétences<br />
                            qui <span style={{ color: '#60a5fa' }}>changent tout</span>
                        </h1>

                        {/* description */}
                        <p className="text-sm mb-8 leading-relaxed max-w-md" style={{ color: 'rgba(255,255,255,0.5)' }}>
                            Des formations expertes en développement, data et design. Apprenez avec les meilleurs professeurs à votre rythme.
                        </p>

                        {/* boutons CTA */}
                        <div className="flex gap-3 mb-8">
                            <button onClick={() => navigate('/formations')}
                                className="px-6 py-2.5 rounded-lg text-sm font-semibold transition"
                                style={{ background: '#3b82f6', color: '#ffffff' }}>
                                Explorer les filières
                            </button>
                            <button onClick={() => navigate('/register')}
                                className="px-6 py-2.5 rounded-lg text-sm font-semibold transition"
                                style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.15)' }}>
                                Commencer gratuitement
                            </button>
                        </div>

                        {/* badges features */}
                        <div className="flex gap-2 flex-wrap">
                            {['PDF & Vidéo', 'Attestation', 'Progression', 'Accès illimité'].map(b => (
                                <span key={b} className="text-xs px-3 py-1 rounded-full"
                                    style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.08)' }}>
                                    {b}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* --- HERO RIGHT: progress cards (katbanow ghi f desktop) --- */}
                    <div className="hidden md:flex flex-col gap-3 w-64">

                        {/* progress cards - statiques (decoration) */}
                        {[
                            { title: 'Développement web', progress: 72, cours: '18/25' },
                            { title: 'SQL avancé', progress: 40, cours: '8/20' },
                        ].map((c) => (
                            <div key={c.title} className="rounded-xl p-4"
                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                                <div className="flex justify-between items-center mb-3">
                                    <span className="text-xs font-medium text-white">{c.title}</span>
                                    <span className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{c.cours} cours</span>
                                </div>
                                {/* progress bar */}
                                <div className="h-1 rounded-full mb-2" style={{ background: 'rgba(255,255,255,0.1)' }}>
                                    <div className="h-1 rounded-full" style={{ width: `${c.progress}%`, background: '#3b82f6' }}></div>
                                </div>
                                <span className="text-xs" style={{ color: '#60a5fa' }}>{c.progress}% complété</span>
                            </div>
                        ))}

                        {/* stats row */}
                        <div className="rounded-xl grid grid-cols-3 overflow-hidden"
                            style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
                            {[['1.2k', 'Étudiants'], ['48', 'Filières'], ['4.8', 'Note']].map(([n, l]) => (
                                <div key={l} className="py-3 text-center" style={{ borderRight: '1px solid rgba(255,255,255,0.08)' }}>
                                    <div className="text-base font-semibold text-white">{n}</div>
                                    <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>{l}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ===========================
                STATS BAR - arba9 chiffres
            =========================== */}
            <div style={{ background: bgAlt, borderBottom: `1px solid ${border}` }}>
                <div className="max-w-4xl mx-auto px-6 py-6 grid grid-cols-4 gap-4 text-center">
                    {[['500+', 'Étudiants'], ['50+', 'Cours'], ['15+', 'Formateurs'], ['98%', 'Satisfaction']].map(([n, l]) => (
                        <div key={l}>
                            <div className="text-xl font-semibold" style={{ color: '#3b82f6' }}>{n}</div>
                            <div className="text-xs mt-1" style={{ color: textSecondary }}>{l}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ===========================
                FILIERES - dynamiques mn DB
                katjib awwal 3 formations
            =========================== */}
            <div className="max-w-5xl mx-auto px-6 py-16">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#3b82f6' }}>Nos formations</p>
                        <h2 className="text-2xl font-semibold" style={{ color: textPrimary }}>Filières populaires</h2>
                    </div>
                    {/* bouton "voir tout" katdir l page formations */}
                    <button onClick={() => navigate('/formations')}
                        className="text-sm px-4 py-2 rounded-lg transition"
                        style={{ color: textSecondary, border: `1px solid ${border}`, background: 'transparent' }}>
                        Voir tout →
                    </button>
                </div>

                <div className="grid md:grid-cols-3 gap-5">
                    {filieres.length === 0 ? (
                        // skeleton loading - katban waqt ma API katjib
                        [...Array(3)].map((_, i) => (
                            <div key={i} className="rounded-xl overflow-hidden animate-pulse"
                                style={{ background: cardBg, border: `1px solid ${border}` }}>
                                <div className="h-32" style={{ background: dark ? 'rgba(255,255,255,0.05)' : '#f0f0f0' }}></div>
                                <div className="p-4 space-y-2">
                                    <div className="h-3 rounded w-1/3" style={{ background: dark ? 'rgba(255,255,255,0.05)' : '#f0f0f0' }}></div>
                                    <div className="h-4 rounded w-3/4" style={{ background: dark ? 'rgba(255,255,255,0.05)' : '#f0f0f0' }}></div>
                                </div>
                            </div>
                        ))
                    ) : (
                        // formations réelles mn DB
                        filieres.map((f, i) => (
                            <div key={f.id || i}
                                onClick={() => navigate(`/formations/${f.id}`)} // katdir l page detail
                                className="rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 group"
                                style={{ background: cardBg, border: `1px solid ${border}` }}>

                                {/* thumbnail - ila kayn katban, wla emoji default */}
                                <div className="h-32 flex items-center justify-center text-4xl group-hover:scale-110 transition-transform duration-300 overflow-hidden"
                                    style={{ background: dark ? 'rgba(59,130,246,0.08)' : '#eff6ff' }}>
                                    {f.thumbnail
                                        ? <img src={`http://localhost:5000/uploads/${f.thumbnail}`} className="w-full h-full object-cover" alt={f.title} />
                                        : '💻'}
                                </div>

                                <div className="p-4">
                                    {/* badge category */}
                                    <span className="text-xs px-2 py-1 rounded-full font-medium"
                                        style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>
                                        {f.category || 'Général'}
                                    </span>

                                    {/* titre formation */}
                                    <h3 className="font-medium text-sm mt-2 mb-3" style={{ color: textPrimary }}>{f.title}</h3>

                                    {/* stats - students w rating mn DB */}
                                    <div className="flex justify-between text-xs pt-3"
                                        style={{ borderTop: `1px solid ${border}`, color: textSecondary }}>
                                        <span>👥 {f.students_count || 0} étudiants</span>
                                        <span>⭐ {f.avg_rating ? Number(f.avg_rating).toFixed(1) : 'N/A'}</span>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* ===========================
                FEATURES - pourquoi nous choisir
                statiques - mashi mn DB
            =========================== */}
            <div className="py-16 px-6" style={{ background: bgAlt, borderTop: `1px solid ${border}` }}>
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-10">
                        <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#3b82f6' }}>Pourquoi nous choisir</p>
                        <h2 className="text-2xl font-semibold" style={{ color: textPrimary }}>Une expérience unique</h2>
                    </div>
                    <div className="grid md:grid-cols-3 gap-5">
                        {features.map((f) => (
                            <div key={f.title} className="p-6 rounded-xl text-center transition"
                                style={{ background: cardBg, border: `1px solid ${border}` }}>
                                {/* icone */}
                                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl mx-auto mb-4"
                                    style={{ background: 'rgba(59,130,246,0.1)' }}>
                                    {f.icon}
                                </div>
                                <h3 className="font-medium text-sm mb-2" style={{ color: textPrimary }}>{f.title}</h3>
                                <p className="text-xs leading-relaxed" style={{ color: textSecondary }}>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ===========================
                CTA - section finale
                dima navy mithl hero
            =========================== */}
            <div className="text-center py-16 px-6" style={{ background: '#1e3a5f' }}>
                <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#60a5fa' }}>Prêt à commencer ?</p>
                <h2 className="text-2xl font-semibold text-white mb-3">Commencez votre formation aujourd'hui</h2>
                <p className="text-sm mb-8" style={{ color: 'rgba(255,255,255,0.4)' }}>Rejoignez plus de 500 étudiants</p>
                {/* bouton katdir l register */}
                <button onClick={() => navigate('/register')}
                    className="px-8 py-3 rounded-lg text-sm font-semibold transition"
                    style={{ background: '#3b82f6', color: '#ffffff' }}>
                    S'inscrire gratuitement →
                </button>
            </div>

        </div>
    );
}