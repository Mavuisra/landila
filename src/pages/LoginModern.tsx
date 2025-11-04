import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const LoginModern: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await login(formData);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Erreur de connexion');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f0f2f5',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      fontFamily: 'Helvetica, Arial, sans-serif'
    }}>
      <div style={{
        display: 'flex',
        maxWidth: '980px',
        width: '100%',
        gap: '40px',
        alignItems: 'center'
      }}>
        {/* Section gauche - Logo et description */}
        <div style={{
          flex: 1,
          paddingRight: '40px'
        }}>
          <div style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#1877f2',
            marginBottom: '16px'
          }}>
            Landila
          </div>
          <div style={{
            fontSize: '24px',
            color: '#1c1e21',
            fontWeight: 'normal',
            lineHeight: '32px'
          }}>
            Suivre et comprendre l'action du gouvernement congolais.
          </div>
        </div>

        {/* Section droite - Formulaire */}
        <div style={{
          flex: '0 0 396px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1), 0 8px 16px rgba(0, 0, 0, 0.1)',
            padding: '20px',
            marginBottom: '28px'
          }}>

            {/* Formulaire */}
            <form onSubmit={handleSubmit}>
              {/* Email */}
              <div style={{ marginBottom: '12px' }}>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: '1px solid #dddfe2',
                    borderRadius: '6px',
                    fontSize: '17px',
                    backgroundColor: 'white',
                    outline: 'none',
                    boxSizing: 'border-box',
                    fontFamily: 'Helvetica, Arial, sans-serif'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#1877f2';
                    e.target.style.boxShadow = '0 0 0 2px #e7f3ff';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#dddfe2';
                    e.target.style.boxShadow = 'none';
                  }}
                  placeholder="Adresse e-mail ou numéro de mobile"
                />
              </div>

              {/* Mot de passe */}
              <div style={{ marginBottom: '12px' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: '1px solid #dddfe2',
                    borderRadius: '6px',
                    fontSize: '17px',
                    backgroundColor: 'white',
                    outline: 'none',
                    boxSizing: 'border-box',
                    fontFamily: 'Helvetica, Arial, sans-serif'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#1877f2';
                    e.target.style.boxShadow = '0 0 0 2px #e7f3ff';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#dddfe2';
                    e.target.style.boxShadow = 'none';
                  }}
                  placeholder="Mot de passe"
                />
              </div>

              {/* Message d'erreur */}
              {error && (
                <div style={{
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#dc2626',
                  padding: '12px',
                  borderRadius: '6px',
                  marginBottom: '12px',
                  fontSize: '14px',
                  textAlign: 'center'
                }}>
                  {error}
                </div>
              )}

              {/* Bouton de connexion */}
              <button
                type="submit"
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: isLoading ? '#9ca3af' : '#1877f2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '20px',
                  fontWeight: 'bold',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  transition: 'background-color 0.2s',
                  fontFamily: 'Helvetica, Arial, sans-serif'
                }}
                onMouseEnter={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.backgroundColor = '#166fe5';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.backgroundColor = '#1877f2';
                  }
                }}
              >
                {isLoading ? 'Connexion...' : 'Se connecter'}
              </button>
            </form>

            {/* Lien mot de passe oublié */}
            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <Link
                to="/forgot-password"
                style={{
                  color: '#1877f2',
                  textDecoration: 'none',
                  fontSize: '14px',
                  fontFamily: 'Helvetica, Arial, sans-serif'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.textDecoration = 'underline';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.textDecoration = 'none';
                }}
              >
                Mot de passe oublié ?
              </Link>
            </div>
          </div>

          {/* Lien vers l'inscription */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1), 0 8px 16px rgba(0, 0, 0, 0.1)',
            padding: '20px',
            textAlign: 'center'
          }}>
            <Link
              to="/register"
              style={{
                display: 'inline-block',
                padding: '12px 24px',
                backgroundColor: '#42b883',
                color: 'white',
                borderRadius: '6px',
                textDecoration: 'none',
                fontWeight: 'bold',
                fontSize: '17px',
                fontFamily: 'Helvetica, Arial, sans-serif',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#369870';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#42b883';
              }}
            >
              Créer un nouveau compte
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginModern;
