import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { dark, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => { logout(); navigate('/login'); };
    const isActive = (path) => location.pathname === path;

    return (
        <nav className="sticky top-0 z-50 transition-colors duration-300"
            style={{
                background: dark ? '#0f172a' : '#ffffff',
                borderBottom: dark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #f1f0f0'
            }}>
            <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">

                <div className="flex items-center gap-8">
                    <Link to="/" className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                            style={{ background: '#3b82f6' }}>
                            <span style={{ fontSize: '14px' }}>🎓</span>
                        </div>
                        <span className="text-base font-semibold tracking-tight"
                            style={{ color: dark ? 'white' : '#111111' }}>
                            EduPro
                        </span>
                    </Link>

                    <div className="hidden md:flex gap-1">
                        {[['/', 'Accueil'], ['/formations', 'Filières']].map(([path, label]) => (
                            <Link key={path} to={path}
                                className="px-4 py-2 rounded-lg text-sm transition-all relative"
                                style={{
                                    color: isActive(path) ? '#3b82f6' : dark ? 'rgba(255,255,255,0.55)' : '#6b7280'
                                }}>
                                {label}
                                {isActive(path) && (
                                    <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full"
                                        style={{ background: '#3b82f6' }}></div>
                                )}
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button onClick={toggleTheme}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all"
                        style={{
                            background: dark ? 'rgba(255,255,255,0.08)' : '#f9f9f9',
                            border: dark ? '1px solid rgba(255,255,255,0.12)' : '1px solid #e5e5e5'
                        }}>
                        {dark ? '☀️' : '🌙'}
                    </button>

                    {user ? (
                        <>
                            {(user.role === 'professor' || user.role === 'admin') && (
                                <Link to="/dashboard"
                                    className="px-4 py-2 rounded-lg text-sm transition-all"
                                    style={{
                                        color: isActive('/dashboard') ? '#3b82f6' : dark ? 'rgba(255,255,255,0.55)' : '#6b7280'
                                    }}>
                                    Dashboard
                                </Link>
                            )}
                            {user.role === 'student' && (
                                <Link to="/student-dashboard"
                                    className="px-4 py-2 rounded-lg text-sm transition-all"
                                    style={{
                                        color: isActive('/student-dashboard') ? '#3b82f6' : dark ? 'rgba(255,255,255,0.55)' : '#6b7280'
                                    }}>
                                    Mon espace
                                </Link>
                            )}
                            <Link to="/profile"
                                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-all"
                                style={{
                                    background: dark ? 'rgba(255,255,255,0.08)' : '#f5f5f5',
                                    border: dark ? '1px solid rgba(255,255,255,0.12)' : '1px solid #e5e5e5'
                                }}>
                                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                                    style={{ background: '#3b82f6', color: '#ffffff' }}>
                                    {user.name?.charAt(0).toUpperCase()}
                                </div>
                                <span className="font-medium"
                                    style={{ color: dark ? 'white' : '#111111' }}>
                                    {user.name?.split(' ')[0]}
                                </span>
                            </Link>
                            <button onClick={handleLogout}
                                className="px-4 py-2 rounded-lg text-sm transition-all"
                                style={{ color: '#ef4444' }}>
                                Déconnexion
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login"
                                className="px-4 py-2 rounded-lg text-sm transition-all"
                                style={{ color: dark ? 'rgba(255,255,255,0.55)' : '#6b7280' }}>
                                Connexion
                            </Link>
                            <Link to="/register"
                                className="px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                                style={{ background: '#3b82f6', color: '#ffffff', borderRadius: '6px' }}>
                                S'inscrire
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}