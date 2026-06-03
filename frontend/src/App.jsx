import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Formations from './pages/Formations';
import FormationDetail from './pages/FormationDetail';
import Dashboard from './pages/Dashboard';
import StudentDashboard from './pages/StudentDashboard';
import Profile from './pages/Profile';
import CreateFormation from './pages/CreateFormation';
import CreateCours from './pages/CreateCours';
import CoursViewer from './pages/CoursViewer';
import Certificate from './pages/Certificate';

const PrivateRoute = ({ children, roles }) => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
    return children;
};

function AppRoutes() {
    return (
        <>
            <Navbar />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/formations" element={<Formations />} />
                <Route path="/formations/:id" element={<FormationDetail />} />
                <Route path="/cours/:id" element={
                    <PrivateRoute><CoursViewer /></PrivateRoute>
                } />
                <Route path="/profile" element={
                    <PrivateRoute><Profile /></PrivateRoute>
                } />
                <Route path="/dashboard" element={
                    <PrivateRoute roles={['professor', 'admin']}><Dashboard /></PrivateRoute>
                } />
                <Route path="/student-dashboard" element={
                    <PrivateRoute roles={['student']}><StudentDashboard /></PrivateRoute>
                } />
                <Route path="/create-formation" element={
                    <PrivateRoute roles={['professor', 'admin']}><CreateFormation /></PrivateRoute>
                } />
                <Route path="/create-cours/:formation_id" element={
                    <PrivateRoute roles={['professor', 'admin']}><CreateCours /></PrivateRoute>
                } />
                <Route path="/certificate/:formation_id" element={
                    <PrivateRoute roles={['student']}><Certificate /></PrivateRoute>
                } />
                {/* kol route ma kaynash katdir l Home */}
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <ThemeProvider>
                <AuthProvider>
                    <AppRoutes />
                </AuthProvider>
            </ThemeProvider>
        </BrowserRouter>
    );
}