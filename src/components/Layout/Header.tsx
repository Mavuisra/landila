import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
const Header: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header style={{
      backgroundColor: 'white',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      borderBottom: '1px solid #dddfe2',
      position: 'sticky',
      top: 0,
      zIndex: 50
    }}>
      <div className="container">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: '72px'
        }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
            <div style={{
              width: '44px',
              height: '44px',
              backgroundColor: '#1877f2',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '12px'
            }}>
              <span style={{ color: 'white', fontWeight: 'bold', fontSize: '22px' }}>L</span>
            </div>
            <div>
              <span style={{
                fontSize: '24px',
                fontWeight: 'bold',
                color: '#1c1e21',
                display: 'block'
              }}>Landila</span>
              
            </div>
          </Link>

          {/* Navigation Desktop */}
          <nav style={{ display: 'none', gap: '8px' }} className="desktop-nav">
            <Link
              to="/"
              style={{
                color: '#65676b',
                textDecoration: 'none',
                padding: '10px 16px',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '500',
                transition: 'all 0.2s',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#1877f2';
                e.currentTarget.style.backgroundColor = '#f0f2f5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#65676b';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <i className="fas fa-home text-lg"></i>
              Accueil
            </Link>
            <Link
              to="/cartography"
              style={{
                color: '#65676b',
                textDecoration: 'none',
                padding: '10px 16px',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '500',
                transition: 'all 0.2s',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#1877f2';
                e.currentTarget.style.backgroundColor = '#f0f2f5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#65676b';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <i className="fas fa-map text-lg"></i>
              Cartographie
            </Link>
            <Link
              to="/ministries"
              style={{
                color: '#65676b',
                textDecoration: 'none',
                padding: '10px 16px',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '500',
                transition: 'all 0.2s',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#1877f2';
                e.currentTarget.style.backgroundColor = '#f0f2f5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#65676b';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <i className="fas fa-building text-lg"></i>
              Ministères
            </Link>
            <Link
              to="/commitments"
              style={{
                color: '#65676b',
                textDecoration: 'none',
                padding: '10px 16px',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '500',
                transition: 'all 0.2s',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#1877f2';
                e.currentTarget.style.backgroundColor = '#f0f2f5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#65676b';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <i className="fas fa-clipboard-list text-lg"></i>
              Engagements
            </Link>
            <Link
              to="/about"
              style={{
                color: '#65676b',
                textDecoration: 'none',
                padding: '10px 16px',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '500',
                transition: 'all 0.2s',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#1877f2';
                e.currentTarget.style.backgroundColor = '#f0f2f5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#65676b';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <i className="fas fa-info-circle text-lg"></i>
              Nous
            </Link>
            {(user?.role === 'admin' || user?.role === 'editor' || user?.role === 'analyst') && (
              <Link
                to="/admin"
                style={{
                  color: '#65676b',
                  textDecoration: 'none',
                  padding: '10px 16px',
                  borderRadius: '8px',
                  fontSize: '15px',
                  fontWeight: '500',
                  transition: 'all 0.2s',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#1877f2';
                  e.currentTarget.style.backgroundColor = '#f0f2f5';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#65676b';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <i className="fas fa-cog text-lg"></i>
                Admin
              </Link>
            )}
          </nav>

          {/* Actions Right */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Lien Talatala - Desktop seulement */}
            <a 
              href="https://talatala.cd" 
              target="_blank" 
              rel="noopener noreferrer"
              style={{
                fontSize: '13px',
                color: '#6b7280',
                textDecoration: 'none',
                padding: '6px 12px',
                borderRadius: '6px',
                border: '1px solid #e5e7eb',
                transition: 'all 0.2s',
                display: 'none',
                alignItems: 'center',
                gap: '6px'
              }}
              className="desktop-only"
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#1877f2';
                e.currentTarget.style.borderColor = '#2563eb';
                e.currentTarget.style.backgroundColor = '#f0f2f5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#6b7280';
                e.currentTarget.style.borderColor = '#e5e7eb';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <i className="fas fa-chart-bar text-lg"></i>
              Baromètre citoyen →
            </a>

            {/* User Menu */}
            {isAuthenticated ? (
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: '#65676b',
                    background: 'none',
                    border: 'none',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#1877f2';
                    e.currentTarget.style.backgroundColor = '#f0f2f5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#65676b';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <div style={{
                    width: '36px',
                    height: '36px',
                    backgroundColor: '#dbeafe',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <span style={{ color: '#2563eb', fontWeight: '600', fontSize: '14px' }}>
                      {user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}
                    </span>
                  </div>
                  <span style={{ fontSize: '15px', fontWeight: '500' }}>
                    {user?.first_name} {user?.last_name}
                  </span>
                  <i className="fas fa-chevron-down text-lg"></i>
                </button>

                {isMenuOpen && (
                  <div style={{
                    position: 'absolute',
                    right: 0,
                    top: '100%',
                    marginTop: '8px',
                    width: '200px',
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                    padding: '8px 0',
                    zIndex: 50,
                    border: '1px solid #e5e7eb'
                  }}>
                    <Link
                      to="/profile"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '10px 16px',
                        fontSize: '15px',
                        color: '#65676b',
                        textDecoration: 'none',
                        transition: 'background-color 0.2s'
                      }}
                      onClick={() => setIsMenuOpen(false)}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <i className="fas fa-user text-lg"></i>
                      Mon Profil
                    </Link>
                    <Link
                      to="/settings"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '10px 16px',
                        fontSize: '15px',
                        color: '#65676b',
                        textDecoration: 'none',
                        transition: 'background-color 0.2s'
                      }}
                      onClick={() => setIsMenuOpen(false)}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <i className="fas fa-cog text-lg"></i>
                      Paramètres
                    </Link>
                    <hr style={{ margin: '8px 0', border: 'none', borderTop: '1px solid #e5e7eb' }} />
                    <button
                      onClick={handleLogout}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        width: '100%',
                        textAlign: 'left',
                        padding: '10px 16px',
                        fontSize: '15px',
                        color: '#65676b',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <i className="fas fa-sign-out-alt text-lg"></i>
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Link
                  to="/login"
                  style={{
                    color: '#65676b',
                    textDecoration: 'none',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontSize: '15px',
                    fontWeight: '500',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#1877f2';
                    e.currentTarget.style.backgroundColor = '#f0f2f5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#65676b';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary"
                  style={{ 
                    fontSize: '15px', 
                    padding: '8px 20px',
                    borderRadius: '8px',
                    fontWeight: '500'
                  }}
                >
                  S'inscrire
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              style={{
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '10px',
                borderRadius: '8px',
                color: '#65676b',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              className="mobile-menu-btn"
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#1877f2';
                e.currentTarget.style.backgroundColor = '#f0f2f5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#65676b';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <i className="fas fa-bars text-lg"></i>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div style={{ display: 'none' }} className="mobile-nav">
            <div style={{
              padding: '16px 0 20px',
              borderTop: '1px solid #e5e7eb',
              backgroundColor: '#f8fafc'
            }}>
              <Link
                to="/"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 20px',
                  fontSize: '16px',
                  fontWeight: '500',
                  color: '#65676b',
                  textDecoration: 'none',
                  transition: 'all 0.2s'
                }}
                onClick={() => setIsMenuOpen(false)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#1877f2';
                  e.currentTarget.style.backgroundColor = '#e0f2fe';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#65676b';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <i className="fas fa-home text-lg"></i>
                Accueil
              </Link>
              <Link
                to="/cartography"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 20px',
                  fontSize: '16px',
                  fontWeight: '500',
                  color: '#65676b',
                  textDecoration: 'none',
                  transition: 'all 0.2s'
                }}
                onClick={() => setIsMenuOpen(false)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#1877f2';
                  e.currentTarget.style.backgroundColor = '#e0f2fe';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#65676b';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <i className="fas fa-map text-lg"></i>
                Cartographie
              </Link>
              <Link
                to="/ministries"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 20px',
                  fontSize: '16px',
                  fontWeight: '500',
                  color: '#65676b',
                  textDecoration: 'none',
                  transition: 'all 0.2s'
                }}
                onClick={() => setIsMenuOpen(false)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#1877f2';
                  e.currentTarget.style.backgroundColor = '#e0f2fe';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#65676b';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <i className="fas fa-building text-lg"></i>
                Ministères
              </Link>
              <Link
                to="/commitments"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 20px',
                  fontSize: '16px',
                  fontWeight: '500',
                  color: '#65676b',
                  textDecoration: 'none',
                  transition: 'all 0.2s'
                }}
                onClick={() => setIsMenuOpen(false)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#1877f2';
                  e.currentTarget.style.backgroundColor = '#e0f2fe';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#65676b';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <i className="fas fa-clipboard-list text-lg"></i>
                Engagements
              </Link>
              <Link
                to="/about"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 20px',
                  fontSize: '16px',
                  fontWeight: '500',
                  color: '#65676b',
                  textDecoration: 'none',
                  transition: 'all 0.2s'
                }}
                onClick={() => setIsMenuOpen(false)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#1877f2';
                  e.currentTarget.style.backgroundColor = '#e0f2fe';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#65676b';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <i className="fas fa-info-circle text-lg"></i>
                À propos
              </Link>
              
              {/* Lien Talatala pour mobile */}
              <a 
                href="https://talatala.cd" 
                target="_blank" 
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 20px',
                  fontSize: '16px',
                  fontWeight: '500',
                  color: '#6b7280',
                  textDecoration: 'none',
                  borderTop: '1px solid #e5e7eb',
                  marginTop: '8px',
                  transition: 'all 0.2s'
                }}
                onClick={() => setIsMenuOpen(false)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#1877f2';
                  e.currentTarget.style.backgroundColor = '#e0f2fe';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#6b7280';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <i className="fas fa-chart-bar text-lg"></i>
                Baromètre citoyen Talatala →
              </a>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;