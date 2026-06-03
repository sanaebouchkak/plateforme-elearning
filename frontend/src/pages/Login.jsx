import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import API from '../api/axios';

export default function Login() {
    // =============================
    // STATE
    // =============================
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const { dark } = useTheme();
    const navigate = useNavigate();

    // =============================
    // HANDLE LOGIN
    // =============================
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await API.post('/auth/login', form);
            login(res.data.user, res.data.token);
            // redirect hasab role
            if (res.data.user.role === 'student') navigate('/formations');
            else navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Email ou mot de passe incorrect');
        } finally {
            setLoading(false);
        }
    };

    // =============================
    // COULEURS - dark/light mode
    // =============================
    const cardBg = dark ? '#0d1829' : '#ffffff';
    const border = dark ? 'rgba(255,255,255,0.07)' : '#e8e6e1';
    const textPrimary = dark ? '#ffffff' : '#111111';
    const textSecondary = dark ? 'rgba(255,255,255,0.4)' : '#6b7280';
    const inputBg = dark ? '#0A1628' : '#f7f6f4';
    const inputBorder = dark ? 'rgba(255,255,255,0.1)' : '#e8e6e1';

    return (
        <div className="min-h-screen flex transition-colors duration-300"
            style={{ background: dark ? '#080f1c' : '#f7f6f4' }}>

            {/* ===========================
                LEFT - visuel navy
                katban ghi f desktop
            =========================== */}
            <div className="hidden md:flex flex-col justify-center px-12 flex-1"
                style={{ background: '#1e3a5f' }}>

                {/* logo */}
                <div className="flex items-center gap-3 mb-12">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{ background: '#3b82f6' }}>
                        <span style={{ fontSize: '18px' }}>🎓</span>
                    </div>
                    <span className="text-white font-semibold text-lg">EduPro</span>
                </div>

                {/* titre */}
                <h2 className="text-3xl font-semibold text-white mb-4 leading-tight">
                    Continuez votre<br />
                    <span style={{ color: '#60a5fa' }}>apprentissage</span>
                </h2>
                <p className="text-sm mb-10" style={{ color: 'rgba(255,255,255,0.5)' }}>
                    Connectez-vous pour accéder à vos formations et suivre votre progression.
                </p>

                {/* features list */}
                <div className="flex flex-col gap-4">
                    {[
                        { icon: '📚', text: 'Accès à toutes vos formations' },
                        { icon: '📊', text: 'Suivi de progression en temps réel' },
                        { icon: '🏅', text: 'Vos certificats disponibles' },
                    ].map(f => (
                        <div key={f.text} className="flex items-center gap-3">
                            {/* icone */}
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                                style={{ background: 'rgba(59,130,246,0.2)' }}>
                                <span style={{ fontSize: '14px' }}>{f.icon}</span>
                            </div>
                            <span className="text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>{f.text}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* ===========================
                RIGHT - form login
            =========================== */}
            <div className="flex items-center justify-center w-full md:w-auto md:min-w-[420px] p-8"
                style={{ background: cardBg }}>
                <div className="w-full max-w-sm">

                    {/* header form */}
                    <div className="mb-8">
                        <h2 className="text-2xl font-semibold mb-1" style={{ color: textPrimary }}>
                            Connexion
                        </h2>
                        <p className="text-sm" style={{ color: textSecondary }}>
                            Pas encore de compte ?{' '}
                            <Link to="/register" style={{ color: '#3b82f6' }} className="font-medium hover:underline">
                                S'inscrire
                            </Link>
                        </p>
                    </div>

                    {/* message erreur */}
                    {error && (
                        <div className="text-sm px-4 py-3 rounded-lg mb-5"
                            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}>
                            {error}
                        </div>
                    )}

                    {/* form */}
                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* email */}
                        <div>
                            <label className="text-xs font-semibold uppercase tracking-wider block mb-2"
                                style={{ color: textSecondary }}>
                                Email
                            </label>
                            <input
                                className="w-full rounded-lg px-4 py-3 text-sm outline-none transition-all"
                                style={{ background: inputBg, border: `1px solid ${inputBorder}`, color: textPrimary }}
                                type="email"
                                placeholder="exemple@email.com"
                                value={form.email}
                                onChange={e => setForm({ ...form, email: e.target.value })}
                                required
                            />
                        </div>

                        {/* mot de passe */}
                        <div>
                            <label className="text-xs font-semibold uppercase tracking-wider block mb-2"
                                style={{ color: textSecondary }}>
                                Mot de passe
                            </label>
                            <input
                                className="w-full rounded-lg px-4 py-3 text-sm outline-none transition-all"
                                style={{ background: inputBg, border: `1px solid ${inputBorder}`, color: textPrimary }}
                                type="password"
                                placeholder="••••••••"
                                value={form.password}
                                onChange={e => setForm({ ...form, password: e.target.value })}
                                required
                            />
                        </div>

                        {/* bouton submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 rounded-lg text-sm font-semibold text-white transition disabled:opacity-60 mt-2"
                            style={{ background: '#3b82f6' }}>
                            {loading ? 'Connexion...' : 'Se connecter →'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}