import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer style={{
      backgroundColor: '#111827',
      color: 'white',
      marginTop: 'auto'
    }}>
      <div className="container" style={{ padding: '48px 0' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '32px',
          marginBottom: '32px'
        }}>
          {/* Logo et description */}
          <div style={{ gridColumn: 'span 2' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                backgroundColor: '#2563eb',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '12px'
              }}>
                <span style={{ color: 'white', fontWeight: 'bold', fontSize: '20px' }}>L</span>
              </div>
              <div>
                <span style={{ fontSize: '22px', fontWeight: 'bold', display: 'block' }}>Landila</span>
                <span style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '500' }}>
                  Suivre l'action gouvernementale
                </span>
              </div>
            </div>
            <p style={{
              color: '#d1d5db',
              marginBottom: '20px',
              maxWidth: '400px',
              lineHeight: '1.6'
            }}>
              Plateforme développée par Ebuteli pour documenter, visualiser et évaluer 
              la mise en œuvre des engagements du gouvernement de la RDC.
            </p>
            
            {/* Partenaires */}
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#9ca3af',
                marginBottom: '12px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Partenaires
              </h4>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  padding: '8px 12px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  color: '#d1d5db'
                }}>
                  Ebuteli
                </div>
                <div style={{
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  padding: '8px 12px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  color: '#d1d5db'
                }}>
                  Sida
                </div>
                <div style={{
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  padding: '8px 12px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  color: '#d1d5db'
                }}>
                  Ambassade de Suède
                </div>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '16px' }}>
              <a href="https://twitter.com/ebuteli" style={{
                color: '#9ca3af',
                textDecoration: 'none',
                transition: 'color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#9ca3af'}
              >
                <i className="fab fa-twitter text-lg"></i>
              </a>
              <a href="https://facebook.com/ebuteli" style={{
                color: '#9ca3af',
                textDecoration: 'none',
                transition: 'color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#9ca3af'}
              >
                <i className="fab fa-facebook text-lg"></i>
              </a>
              <a href="https://linkedin.com/company/ebuteli" style={{
                color: '#9ca3af',
                textDecoration: 'none',
                transition: 'color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#9ca3af'}
              >
                <i className="fab fa-linkedin text-lg"></i>
              </a>
              <a href="https://youtube.com/@ebuteli" style={{
                color: '#9ca3af',
                textDecoration: 'none',
                transition: 'color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#9ca3af'}
              >
                <i className="fab fa-youtube text-lg"></i>
              </a>
            </div>
          </div>

          {/* Liens rapides */}
          <div>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '600',
              marginBottom: '16px',
              color: 'white'
            }}>Liens Rapides</h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              <li style={{ marginBottom: '8px' }}>
                <Link to="/" style={{
                  color: '#d1d5db',
                  textDecoration: 'none',
                  transition: 'color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#d1d5db'}
                >
                  Accueil
                </Link>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Link to="/cartography" style={{
                  color: '#d1d5db',
                  textDecoration: 'none',
                  transition: 'color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#d1d5db'}
                >
                  Cartographie
                </Link>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Link to="/ministries" style={{
                  color: '#d1d5db',
                  textDecoration: 'none',
                  transition: 'color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#d1d5db'}
                >
                  Ministères
                </Link>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Link to="/commitments" style={{
                  color: '#d1d5db',
                  textDecoration: 'none',
                  transition: 'color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#d1d5db'}
                >
                  Engagements
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '600',
              marginBottom: '16px',
              color: 'white'
            }}>Contact</h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              <li style={{ marginBottom: '8px', color: '#d1d5db' }}>
                <span style={{ display: 'block' }}>📧 Email: info@ebuteli.org</span>
              </li>
              <li style={{ marginBottom: '8px', color: '#d1d5db' }}>
                <span style={{ display: 'block' }}>🌐 Site: ebuteli.org</span>
              </li>
              <li style={{ marginBottom: '8px', color: '#d1d5db' }}>
                <span style={{ display: 'block' }}>📍 Adresse: Kinshasa, RDC</span>
              </li>
              <li style={{ marginBottom: '16px' }}>
                <a href="https://talatala.cd" target="_blank" rel="noopener noreferrer" style={{
                  color: '#d1d5db',
                  textDecoration: 'none',
                  fontSize: '14px',
                  transition: 'color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#d1d5db'}
                >
                  Voir le baromètre citoyen Talatala →
                </a>
              </li>
            </ul>
            <button style={{
              backgroundColor: '#2563eb',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
            >
              Contactez-nous
            </button>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid #374151',
          paddingTop: '32px',
          marginTop: '32px'
        }}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            alignItems: 'center',
            textAlign: 'center'
          }}>
            <p style={{
              color: '#9ca3af',
              fontSize: '14px',
              margin: 0
            }}>
              © 2025 Ebuteli – Landila. Tous droits réservés.
            </p>
            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <a href="/privacy" style={{
                color: '#9ca3af',
                textDecoration: 'none',
                fontSize: '14px',
                transition: 'color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#9ca3af'}
              >
                Politique de confidentialité
              </a>
              <a href="/terms" style={{
                color: '#9ca3af',
                textDecoration: 'none',
                fontSize: '14px',
                transition: 'color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#9ca3af'}
              >
                Conditions d'utilisation
              </a>
              <a href="/legal" style={{
                color: '#9ca3af',
                textDecoration: 'none',
                fontSize: '14px',
                transition: 'color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#9ca3af'}
              >
                Mentions légales
              </a>
              <a href="/api" style={{
                color: '#9ca3af',
                textDecoration: 'none',
                fontSize: '14px',
                transition: 'color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#9ca3af'}
              >
                Accès API / Données ouvertes
              </a>
            </div>
            <div style={{ 
              display: 'flex', 
              gap: '16px', 
              justifyContent: 'center', 
              marginTop: '16px',
              alignItems: 'center'
            }}>
              <span style={{ color: '#9ca3af', fontSize: '12px' }}>Langues:</span>
              <a href="#" style={{
                color: '#9ca3af',
                textDecoration: 'none',
                fontSize: '12px',
                padding: '2px 6px',
                border: '1px solid #374151',
                borderRadius: '4px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'white';
                e.currentTarget.style.borderColor = '#6b7280';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#9ca3af';
                e.currentTarget.style.borderColor = '#374151';
              }}
              >
                FR
              </a>
              <a href="#" style={{
                color: '#9ca3af',
                textDecoration: 'none',
                fontSize: '12px',
                padding: '2px 6px',
                border: '1px solid #374151',
                borderRadius: '4px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'white';
                e.currentTarget.style.borderColor = '#6b7280';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#9ca3af';
                e.currentTarget.style.borderColor = '#374151';
              }}
              >
                EN
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;