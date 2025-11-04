import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User } from '../types';

const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    organization: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone: user.phone || '',
        organization: user.organization || '',
      });
    }
  }, [user]);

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
    setSuccess('');

    try {
      await updateUser(formData);
      setSuccess('Profil mis à jour avec succès');
      setIsEditing(false);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Erreur lors de la mise à jour');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-danger-600 text-6xl mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Non autorisé</h2>
          <p className="text-gray-600">Vous devez être connecté pour accéder à cette page.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <div className="container" style={{ padding: '40px 0' }}>
        {/* Header */}
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '16px', color: '#111827' }}>
            Mon Profil
          </h1>
          <p style={{ fontSize: '1.125rem', color: '#6b7280' }}>
            Gérez vos informations personnelles et vos préférences
          </p>
        </div>

        {/* Profile Card */}
        <div className="card" style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
            <div style={{ 
              width: '80px', 
              height: '80px', 
              backgroundColor: '#2563eb', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              marginRight: '24px'
            }}>
              <span style={{ color: 'white', fontSize: '1.5rem', fontWeight: 'bold' }}>
                {user.first_name?.charAt(0)}{user.last_name?.charAt(0)}
              </span>
            </div>
            <div>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>
                {user.first_name} {user.last_name}
              </h2>
              <p style={{ color: '#6b7280', marginBottom: '12px', fontSize: '1.125rem' }}>
                {user.email}
              </p>
              <div style={{ 
                backgroundColor: user.role === 'admin' ? '#fef2f2' : 
                               user.role === 'analyst' ? '#eff6ff' :
                               user.role === 'editor' ? '#f0fdf4' : '#f9fafb',
                color: user.role === 'admin' ? '#dc2626' :
                       user.role === 'analyst' ? '#2563eb' :
                       user.role === 'editor' ? '#16a34a' : '#6b7280',
                padding: '6px 16px', 
                borderRadius: '20px',
                fontSize: '0.875rem',
                fontWeight: '600',
                display: 'inline-block'
              }}>
                {user.role === 'admin' ? 'Administrateur' :
                 user.role === 'analyst' ? 'Analyste' :
                 user.role === 'editor' ? 'Éditeur' : 'Observateur'}
              </div>
            </div>
          </div>

          {/* User Stats */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
            gap: '16px',
            marginTop: '24px'
          }}>
            <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#f0f9ff', borderRadius: '8px' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2563eb', marginBottom: '4px' }}>
                {new Date(user.created_at).toLocaleDateString('fr-FR')}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Membre depuis</div>
            </div>
            
            <div style={{ textAlign: 'center', padding: '16px', backgroundColor: user.is_verified ? '#f0fdf4' : '#fef3c7', borderRadius: '8px' }}>
              <div style={{ 
                fontSize: '1.5rem', 
                fontWeight: 'bold', 
                color: user.is_verified ? '#22c55e' : '#f59e0b', 
                marginBottom: '4px' 
              }}>
                {user.is_verified ? '✓' : '⏳'}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                {user.is_verified ? 'Vérifié' : 'En attente'}
              </div>
            </div>
            
            <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#6b7280', marginBottom: '4px' }}>
                {user.organization ? '🏢' : '❓'}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                {user.organization || 'Non spécifiée'}
              </div>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="card" style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827' }}>
              Informations Personnelles
            </h2>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="btn btn-primary"
                style={{ fontSize: '0.875rem', padding: '8px 16px' }}
              >
                Modifier
              </button>
            )}
          </div>

          {error && (
            <div style={{ 
              backgroundColor: '#fef2f2', 
              border: '1px solid #fecaca', 
              color: '#dc2626', 
              padding: '12px 16px', 
              borderRadius: '8px',
              marginBottom: '20px'
            }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{ 
              backgroundColor: '#f0fdf4', 
              border: '1px solid #bbf7d0', 
              color: '#16a34a', 
              padding: '12px 16px', 
              borderRadius: '8px',
              marginBottom: '20px'
            }}>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
              gap: '20px',
              marginBottom: '24px'
            }}>
              <div>
                <label htmlFor="first_name" className="label">
                  Prénom
                </label>
                <input
                  id="first_name"
                  name="first_name"
                  type="text"
                  required
                  className="input"
                  value={formData.first_name}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <label htmlFor="last_name" className="label">
                  Nom
                </label>
                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  required
                  className="input"
                  value={formData.last_name}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <label htmlFor="email" className="label">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="input"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <label htmlFor="phone" className="label">
                  Téléphone
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  className="input"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="organization" className="label">
                  Organisation
                </label>
                <input
                  id="organization"
                  name="organization"
                  type="text"
                  className="input"
                  value={formData.organization}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>
            </div>

            {isEditing && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      first_name: user.first_name || '',
                      last_name: user.last_name || '',
                      email: user.email || '',
                      phone: user.phone || '',
                      organization: user.organization || '',
                    });
                  }}
                  className="btn btn-secondary"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn btn-primary"
                >
                  {isLoading ? 'Sauvegarde...' : 'Sauvegarder'}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Security Settings */}
        <div className="card">
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '24px', color: '#111827' }}>
            Sécurité
          </h2>
          
          <div style={{ display: 'grid', gap: '20px' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '20px',
              backgroundColor: '#f9fafb',
              borderRadius: '8px',
              border: '1px solid #e5e7eb'
            }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                  Mot de passe
                </h3>
                <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  Dernière modification il y a 30 jours
                </p>
              </div>
              <button className="btn btn-secondary" style={{ fontSize: '0.875rem', padding: '8px 16px' }}>
                Modifier
              </button>
            </div>
            
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '20px',
              backgroundColor: '#f9fafb',
              borderRadius: '8px',
              border: '1px solid #e5e7eb'
            }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                  Authentification à deux facteurs
                </h3>
                <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  Non activée
                </p>
              </div>
              <button className="btn btn-secondary" style={{ fontSize: '0.875rem', padding: '8px 16px' }}>
                Activer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
