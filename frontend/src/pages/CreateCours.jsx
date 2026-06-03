import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import API from '../api/axios';

export default function CreateCours() {
    const { formation_id } = useParams();
    const [form, setForm] = useState({ title: '', description: '', type: 'video', duration: '', order_index: '', module: '' });
    const [file, setFile] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { dark } = useTheme();
    const navigate = useNavigate();

    const bg = dark ? '#080f1c' : '#f7f6f4';
    const cardBg = dark ? '#0d1829' : '#ffffff';
    const border = dark ? 'rgba(255,255,255,0.07)' : '#e8e6e1';
    const textPrimary = dark ? '#ffffff' : '#111111';
    const textSecondary = dark ? 'rgba(255,255,255,0.4)' : '#6b7280';
    const inputBg = dark ? '#0A1628' : '#f7f6f4';
    const inputBorder = dark ? 'rgba(255,255,255,0.1)' : '#e8e6e1';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const formData = new FormData();
            formData.append('formation_id', formation_id);
            Object.entries(form).forEach(([k, v]) => formData.append(k, v));
            if (file) formData.append('file', file);
            await API.post('/cours', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            navigate(`/formations/${formation_id}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen py-10 px-6 transition-colors duration-300" style={{ background: bg }}>
            <div className="max-w-lg mx-auto">
                <button onClick={() => navigate(`/formations/${formation_id}`)}
                    className="flex items-center gap-2 text-sm font-medium mb-6 transition hover:gap-3"
                    style={{ color: '#3b82f6' }}>
                    ← Retour
                </button>

                <div className="rounded-xl p-7" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <h2 className="text-lg font-semibold mb-6" style={{ color: textPrimary }}>➕ Ajouter un cours</h2>

                    {error && (
                        <div className="text-sm px-4 py-3 rounded-lg mb-5"
                            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {[
                            { label: 'Module', key: 'module', placeholder: 'Ex: JavaScript, HTML/CSS...', required: true },
                            { label: 'Titre du cours', key: 'title', placeholder: 'Ex: Introduction à JS', required: true },
                        ].map(({ label, key, placeholder, required }) => (
                            <div key={key}>
                                <label className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: textSecondary }}>{label}</label>
                                <input
                                    className="w-full rounded-lg px-4 py-3 text-sm outline-none transition"
                                    style={{ background: inputBg, border: `1px solid ${inputBorder}`, color: textPrimary }}
                                    placeholder={placeholder}
                                    value={form[key]}
                                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                                    required={required}
                                />
                            </div>
                        ))}

                        <div>
                            <label className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: textSecondary }}>Description</label>
                            <textarea
                                className="w-full rounded-lg px-4 py-3 text-sm outline-none transition resize-none"
                                style={{ background: inputBg, border: `1px solid ${inputBorder}`, color: textPrimary }}
                                placeholder="Description..."
                                rows={3}
                                value={form.description}
                                onChange={e => setForm({ ...form, description: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: textSecondary }}>Type</label>
                            <select
                                className="w-full rounded-lg px-4 py-3 text-sm outline-none"
                                style={{ background: inputBg, border: `1px solid ${inputBorder}`, color: textPrimary }}
                                value={form.type}
                                onChange={e => setForm({ ...form, type: e.target.value })}>
                                <option value="video">🎬 Vidéo</option>
                                <option value="pdf">📄 PDF</option>
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: textSecondary }}>Durée (min)</label>
                                <input
                                    className="w-full rounded-lg px-4 py-3 text-sm outline-none"
                                    style={{ background: inputBg, border: `1px solid ${inputBorder}`, color: textPrimary }}
                                    type="number" placeholder="30"
                                    value={form.duration}
                                    onChange={e => setForm({ ...form, duration: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: textSecondary }}>Ordre</label>
                                <input
                                    className="w-full rounded-lg px-4 py-3 text-sm outline-none"
                                    style={{ background: inputBg, border: `1px solid ${inputBorder}`, color: textPrimary }}
                                    type="number" placeholder="1"
                                    value={form.order_index}
                                    onChange={e => setForm({ ...form, order_index: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: textSecondary }}>Fichier *</label>
                            <input
                                className="w-full rounded-lg px-4 py-3 text-sm outline-none"
                                style={{ background: inputBg, border: `1px solid ${inputBorder}`, color: textPrimary }}
                                type="file" accept=".pdf,video/*"
                                onChange={e => setFile(e.target.files[0])}
                                required
                            />
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button type="button" onClick={() => navigate(`/formations/${formation_id}`)}
                                className="flex-1 py-3 rounded-lg text-sm font-medium transition"
                                style={{ background: dark ? 'rgba(255,255,255,0.05)' : '#f7f6f4', color: textSecondary }}>
                                Annuler
                            </button>
                            <button type="submit" disabled={loading}
                                className="flex-1 py-3 rounded-lg text-sm font-semibold text-white transition disabled:opacity-60"
                                style={{ background: '#3b82f6' }}>
                                {loading ? 'Ajout...' : 'Ajouter le cours'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}