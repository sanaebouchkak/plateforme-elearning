import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import API from '../api/axios';

export default function Certificate() {
    const { formation_id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [formation, setFormation] = useState(null);

    useEffect(() => {
        API.get(`/formations/${formation_id}`)
            .then(res => setFormation(res.data))
            .catch(() => {});
    }, [formation_id]);

    const date = new Date().toLocaleDateString('fr-FR', {
        day: 'numeric', month: 'long', year: 'numeric'
    });

    const handlePrint = () => window.print();

    if (!formation) return null;

    return (
        <div>
            {/* boutons - katkhbaw f print */}
            <div className="no-print p-4 flex gap-3">
                <button onClick={() => navigate(-1)}
                    className="text-sm px-4 py-2 rounded-lg"
                    style={{ background: '#f7f6f4', color: '#6b7280' }}>
                    ← Retour
                </button>
                <button onClick={handlePrint}
                    className="text-sm px-4 py-2 rounded-lg text-white font-semibold"
                    style={{ background: '#3b82f6' }}>
                    🖨️ Imprimer / Télécharger PDF
                </button>
            </div>

            {/* certificat */}
            <div className="certificate-page" style={{
                width: '800px',
                margin: '0 auto',
                padding: '60px',
                border: '3px solid #3b82f6',
                borderRadius: '16px',
                textAlign: 'center',
                fontFamily: 'Georgia, serif',
                background: '#ffffff',
                position: 'relative',
                boxShadow: '0 4px 40px rgba(0,0,0,0.08)'
            }}>
                {/* coins décoratifs */}
                {['top-4 left-4', 'top-4 right-4', 'bottom-4 left-4', 'bottom-4 right-4'].map((pos, i) => (
                    <div key={i} className={`absolute ${pos} w-8 h-8`}
                        style={{ border: '2px solid #3b82f6', borderRadius: '4px', opacity: 0.3 }}></div>
                ))}

                {/* logo */}
                <div style={{
                    width: '56px', height: '56px',
                    background: '#3b82f6',
                    borderRadius: '12px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 16px',
                    fontSize: '24px'
                }}>🎓</div>

                <div style={{ fontSize: '13px', color: '#3b82f6', fontFamily: 'sans-serif', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '8px' }}>
                    EduPro — Plateforme de Formation
                </div>

                <div style={{ width: '60px', height: '1px', background: '#3b82f6', margin: '16px auto', opacity: 0.3 }}></div>

                <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#111', marginBottom: '8px' }}>
                    Certificat de Réussite
                </h1>

                <p style={{ fontSize: '14px', color: '#6b7280', fontFamily: 'sans-serif', marginBottom: '32px' }}>
                    Ce certificat est décerné à
                </p>

                {/* nom student */}
                <div style={{
                    fontSize: '36px',
                    color: '#1e3a5f',
                    fontStyle: 'italic',
                    fontWeight: 'bold',
                    marginBottom: '8px',
                    borderBottom: '1px solid #e8e6e1',
                    paddingBottom: '16px',
                    display: 'inline-block',
                    minWidth: '300px'
                }}>
                    {user?.name}
                </div>

                <p style={{ fontSize: '14px', color: '#6b7280', fontFamily: 'sans-serif', margin: '24px 0 8px' }}>
                    pour avoir complété avec succès la formation
                </p>

                {/* titre formation */}
                <h2 style={{
                    fontSize: '22px',
                    color: '#3b82f6',
                    fontFamily: 'sans-serif',
                    fontWeight: '700',
                    marginBottom: '8px'
                }}>
                    {formation.title}
                </h2>

                <p style={{ fontSize: '13px', color: '#9ca3af', fontFamily: 'sans-serif', marginBottom: '40px' }}>
                    {formation.level} • {formation.category}
                </p>

                {/* signature row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '40px' }}>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ width: '150px', height: '1px', background: '#e8e6e1', marginBottom: '8px' }}></div>
                        <div style={{ fontSize: '12px', color: '#9ca3af', fontFamily: 'sans-serif' }}>Date</div>
                        <div style={{ fontSize: '13px', color: '#111', fontFamily: 'sans-serif', fontWeight: '500' }}>{date}</div>
                    </div>

                    {/* badge 100% */}
                    <div style={{
                        width: '80px', height: '80px',
                        borderRadius: '50%',
                        border: '3px solid #3b82f6',
                        display: 'flex', flexDirection: 'column',
                        alignItems: 'center', justifyContent: 'center',
                        color: '#3b82f6'
                    }}>
                        <div style={{ fontSize: '18px', fontWeight: 'bold' }}>100%</div>
                        <div style={{ fontSize: '9px', letterSpacing: '0.05em' }}>COMPLÉTÉ</div>
                    </div>

                    <div style={{ textAlign: 'center' }}>
                        <div style={{ width: '150px', height: '1px', background: '#e8e6e1', marginBottom: '8px' }}></div>
                        <div style={{ fontSize: '12px', color: '#9ca3af', fontFamily: 'sans-serif' }}>Instructeur</div>
                        <div style={{ fontSize: '13px', color: '#111', fontFamily: 'sans-serif', fontWeight: '500' }}>{formation.professor_name}</div>
                    </div>
                </div>
            </div>

            {/* CSS print - katkhbi nav w boutons */}
            <style>{`
                @media print {
                    .no-print { display: none !important; }
                    nav { display: none !important; }
                    body { margin: 0; }
                    .certificate-page {
                        box-shadow: none !important;
                        border-radius: 0 !important;
                        width: 100% !important;
                        padding: 40px !important;
                        border: 3px solid #3b82f6 !important;
                    }
                }
            `}</style>
        </div>
    );
}