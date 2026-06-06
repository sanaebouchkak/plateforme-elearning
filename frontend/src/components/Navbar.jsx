import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { dark, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav
            style={{
                position: 'sticky',
                top: 0,
                zIndex: 1000,
                background: dark ? '#0b0f19' : '#ffffff',
                borderBottom: dark ? '1px solid rgba(255,255,255,0.06)' : '1px solid #eaeaea',
                backdropFilter: 'blur(10px)',
            }}
        >
            <div
                style={{
                    maxWidth: '1200px',
                    margin: '0 auto',
                    padding: '0 20px',
                    height: '64px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}
            >

                {/* LOGO */}
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
                    <div
                        style={{
                            width: 34,
                            height: 34,
                            borderRadius: 10,
                            background: 'linear-gradient(135deg,#4f46e5,#06b6d4)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: 16,
                            fontWeight: 700,
                        }}
                    >
                        🎓
                    </div>

                    <span
                        style={{
                            fontSize: 18,
                            fontWeight: 700,
                            color: dark ? '#fff' : '#111',
                            letterSpacing: '-0.5px',
                        }}
                    >
                        EduPro
                    </span>
                </Link>

                {/* LINKS */}
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    {[
                        ['/', 'Accueil'],
                        ['/formations', 'Formations'],
                    ].map(([path, label]) => (
                        <Link
                            key={path}
                            to={path}
                            style={{
                                padding: '8px 14px',
                                borderRadius: 10,
                                fontSize: 14,
                                fontWeight: 500,
                                textDecoration: 'none',
                                color: isActive(path)
                                    ? '#4f46e5'
                                    : dark
                                    ? 'rgba(255,255,255,0.65)'
                                    : '#4b5563',
                                background: isActive(path)
                                    ? dark
                                        ? 'rgba(79,70,229,0.15)'
                                        : '#eef2ff'
                                    : 'transparent',
                                transition: '0.2s',
                            }}
                        >
                            {label}
                        </Link>
                    ))}
                </div>

                {/* RIGHT SIDE */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>

                    {/* THEME */}
                    <button
                        onClick={toggleTheme}
                        style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            border: dark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e5e7eb',
                            background: dark ? '#111827' : '#fff',
                            cursor: 'pointer',
                            fontSize: 16,
                        }}
                    >
                        {dark ? '☀️' : '🌙'}
                    </button>

                    {/* USER */}
                    {user ? (
                        <>
                            <Link
                                to={user.role === 'student' ? '/student-dashboard' : '/dashboard'}
                                style={{
                                    padding: '8px 12px',
                                    borderRadius: 10,
                                    fontSize: 14,
                                    fontWeight: 500,
                                    textDecoration: 'none',
                                    color: dark ? '#fff' : '#111',
                                    background: dark ? '#111827' : '#f3f4f6',
                                    border: dark ? '1px solid rgba(255,255,255,0.06)' : '1px solid #e5e7eb',
                                }}
                            >
                                Dashboard
                            </Link>

                            <Link
                                to="/profile"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    padding: '6px 10px',
                                    borderRadius: 999,
                                    background: dark ? '#111827' : '#f3f4f6',
                                    textDecoration: 'none',
                                }}
                            >
                                <div
                                    style={{
                                        width: 26,
                                        height: 26,
                                        borderRadius: '50%',
                                        background: '#4f46e5',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontSize: 12,
                                        fontWeight: 700,
                                    }}
                                >
                                    {user.name?.charAt(0).toUpperCase()}
                                </div>

                                <span
                                    style={{
                                        fontSize: 13,
                                        fontWeight: 500,
                                        color: dark ? '#fff' : '#111',
                                    }}
                                >
                                    {user.name?.split(' ')[0]}
                                </span>
                            </Link>

                            <button
                                onClick={handleLogout}
                                style={{
                                    padding: '8px 12px',
                                    borderRadius: 10,
                                    border: 'none',
                                    background: '#ef4444',
                                    color: 'white',
                                    fontSize: 13,
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                }}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                style={{
                                    fontSize: 14,
                                    color: dark ? '#cbd5e1' : '#6b7280',
                                    textDecoration: 'none',
                                }}
                            >
                                Connexion
                            </Link>

                            <Link
                                to="/register"
                                style={{
                                    padding: '8px 14px',
                                    borderRadius: 10,
                                    background: '#4f46e5',
                                    color: 'white',
                                    textDecoration: 'none',
                                    fontSize: 14,
                                    fontWeight: 600,
                                }}
                            >
                                S'inscrire
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}