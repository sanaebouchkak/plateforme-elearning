import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';

export default function Register() {
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await API.post('/auth/register', form);
            setSuccess(true);
            setTimeout(() => navigate('/login'), 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur inscription');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center px-4 transition-colors duration-300">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl dark:shadow-gray-950 w-full max-w-md p-8 border border-gray-100 dark:border-gray-800">
                <div className="text-center mb-8">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4"
                        style={{ background: 'linear-gradient(135deg, #2563EB, #7c3aed)' }}>🎓</div>
                    <h2 className="text-2xl font-black text-gray-900 dark:text-white">Créer un compte</h2>
                    <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Rejoignez la plateforme gratuitement</p>
                </div>

                {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 text-red-500 text-sm px-4 py-3 rounded-xl mb-4 border border-red-100 dark:border-red-800">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-sm px-4 py-3 rounded-xl mb-4 border border-green-100 dark:border-green-800">
                        ✅ Compte créé ! Redirection vers la connexion...
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-sm font-bold text-gray-700 dark:text-gray-300 block mb-1.5">Nom complet</label>
                        <input
                            className="w-full border-2 border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-400 dark:placeholder-gray-500"
                            placeholder="Mohamed Ennaani"
                            value={form.name}
                            onChange={e => setForm({ ...form, name: e.target.value })}
                            required
                        />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-gray-700 dark:text-gray-300 block mb-1.5">Email</label>
                        <input
                            className="w-full border-2 border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-400 dark:placeholder-gray-500"
                            type="email"
                            placeholder="exemple@email.com"
                            value={form.email}
                            onChange={e => setForm({ ...form, email: e.target.value })}
                            required
                        />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-gray-700 dark:text-gray-300 block mb-1.5">Mot de passe</label>
                        <input
                            className="w-full border-2 border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-400 dark:placeholder-gray-500"
                            type="password"
                            placeholder="••••••••"
                            value={form.password}
                            onChange={e => setForm({ ...form, password: e.target.value })}
                            required
                        />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-gray-700 dark:text-gray-300 block mb-1.5">Rôle</label>
                        <select
                            className="w-full border-2 border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
                            value={form.role}
                            onChange={e => setForm({ ...form, role: e.target.value })}>
                            <option value="student">👨‍🎓 Étudiant</option>
                            <option value="professor">👨‍🏫 Professeur</option>
                        </select>
                    </div>
                    <button
                        type="submit"
                        disabled={loading || success}
                        className="w-full py-3 rounded-xl text-sm font-black text-white transition disabled:opacity-60 mt-2"
                        style={{ background: 'linear-gradient(135deg, #2563EB, #7c3aed)' }}>
                        {loading ? 'Chargement...' : "Créer mon compte →"}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-400 dark:text-gray-500 mt-6">
                    Déjà un compte ?{' '}
                    <Link to="/login" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
                        Se connecter
                    </Link>
                </p>
            </div>
        </div>
    );
}