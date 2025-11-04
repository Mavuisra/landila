import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const RegisterModern: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      setIsLoading(false);
      return;
    }

    try {
      await register({
        username: formData.email, // Utiliser l'email comme nom d'utilisateur
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email,
        password: formData.password,
        password_confirm: formData.confirmPassword,
      });
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Erreur lors de l\'inscription');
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
            Rejoignez Landila pour suivre l'action gouvernementale en RDC.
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
              {/* Nom et Prénom */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                  style={{
                    flex: 1,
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
                  placeholder="Prénom"
                />
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  required
                  style={{
                    flex: 1,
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
                  placeholder="Nom"
                />
              </div>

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
                  placeholder="Numéro de mobile ou e-mail"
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
                  placeholder="Nouveau mot de passe"
                />
              </div>

              {/* Confirmation mot de passe */}
              <div style={{ marginBottom: '12px' }}>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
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
                  placeholder="Confirmer le mot de passe"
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

              {/* Bouton d'inscription */}
              <button
                type="submit"
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: isLoading ? '#9ca3af' : '#42b883',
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
                    e.currentTarget.style.backgroundColor = '#369870';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.backgroundColor = '#42b883';
                  }
                }}
              >
                {isLoading ? 'Création...' : 'S\'inscrire'}
              </button>
            </form>
          </div>

          {/* Lien vers la connexion */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1), 0 8px 16px rgba(0, 0, 0, 0.1)',
            padding: '20px',
            textAlign: 'center'
          }}>
            <Link
              to="/login"
              style={{
                display: 'inline-block',
                padding: '12px 24px',
                backgroundColor: '#1877f2',
                color: 'white',
                borderRadius: '6px',
                textDecoration: 'none',
                fontWeight: 'bold',
                fontSize: '17px',
                fontFamily: 'Helvetica, Arial, sans-serif',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#166fe5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#1877f2';
              }}
            >
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterModern;
