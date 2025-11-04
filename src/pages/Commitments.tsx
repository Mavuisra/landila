import React, { useState, useMemo, useCallback } from 'react';
import { GovernmentCommitment, CommitmentCategory, CommitmentMilestone, CommitmentIndicator, CommitmentUpdate, CommitmentEvaluation } from '../types';
import { useOptimizedCommitments } from '../hooks/useOptimizedCommitments';
import CommitmentCard from '../components/CommitmentCard';
import OptimizedLoading from '../components/OptimizedLoading';


const Commitments: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Hook optimisé pour récupérer toutes les données
  const {
    commitments,
    categories,
    milestones,
    indicators,
    updates,
    evaluations,
    isLoading,
    isSecondaryLoading,
    statistics
  } = useOptimizedCommitments({
    search: searchTerm,
    status: selectedStatus,
    category: selectedCategory,
    priority: selectedPriority,
    sortBy,
    sortOrder
  });

  // Les données sont maintenant récupérées via les hooks useApi

  // Fonctions utilitaires
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#42b883';
      case 'in_progress': return '#1877f2';
      case 'draft': return '#65676b';
      case 'published': return '#1877f2';
      case 'delayed': return '#f59e0b';
      case 'cancelled': return '#ef4444';
      default: return '#65676b';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Terminé';
      case 'in_progress': return 'En Cours';
      case 'draft': return 'Brouillon';
      case 'published': return 'Publié';
      case 'delayed': return 'Retardé';
      case 'cancelled': return 'Annulé';
      default: return 'Inconnu';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#42b883';
      default: return '#65676b';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high': return 'Élevée';
      case 'medium': return 'Moyenne';
      case 'low': return 'Faible';
      default: return 'Non définie';
    }
  };

  // Filtrage et tri des engagements optimisé avec useMemo
  const filteredCommitments = useMemo(() => {
    return commitments
    .filter(commitment => {
      const matchesSearch = commitment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           commitment.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           commitment.responsible_ministry?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = !selectedStatus || commitment.status === selectedStatus;
      const matchesCategory = !selectedCategory || commitment.category_name === selectedCategory;
      const matchesPriority = !selectedPriority || commitment.priority === selectedPriority;
      
      return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
    })
    .sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          comparison = (priorityOrder[b.priority as keyof typeof priorityOrder] || 0) - 
                      (priorityOrder[a.priority as keyof typeof priorityOrder] || 0);
          break;
        case 'progress':
          comparison = a.progress_percentage - b.progress_percentage;
          break;
        case 'date':
          comparison = new Date(a.target_date).getTime() - new Date(b.target_date).getTime();
          break;
        default:
          comparison = a.title.localeCompare(b.title);
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [commitments, searchTerm, selectedStatus, selectedCategory, selectedPriority, sortBy, sortOrder]);

  // Les statistiques sont maintenant fournies par le hook optimisé

  if (isLoading) {
    return <OptimizedLoading message="Chargement des engagements" />;
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <div className="container" style={{ padding: '40px 0' }}>
        {/* En-tête professionnel */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'flex-start',
            marginBottom: '24px'
          }}>
            <div>
              <h1 style={{ 
                fontSize: '2.75rem', 
                fontWeight: 'bold', 
                marginBottom: '12px', 
                color: '#111827',
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
              }}>
                <i className="fas fa-file-alt text-lg text-blue-600"></i>
            Base de Données des Engagements
          </h1>
              <p style={{ 
                fontSize: '1.25rem', 
                color: '#6b7280', 
                maxWidth: '700px',
                lineHeight: '1.6'
              }}>
                Suivi et évaluation des engagements gouvernementaux de la République Démocratique du Congo
          </p>
        </div>

            {/* Contrôles de vue */}
            <div style={{ 
              display: 'flex', 
              gap: '12px', 
              alignItems: 'center' 
            }}>
              <div style={{ 
                display: 'flex', 
                backgroundColor: '#f3f4f6', 
                borderRadius: '8px', 
                padding: '4px' 
              }}>
                <button
                  onClick={() => setViewMode('grid')}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: viewMode === 'grid' ? '#2563eb' : 'transparent',
                    color: viewMode === 'grid' ? 'white' : '#6b7280',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    transition: 'all 0.2s'
                  }}
                >
                  Grille
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: viewMode === 'list' ? '#2563eb' : 'transparent',
                    color: viewMode === 'list' ? 'white' : '#6b7280',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    transition: 'all 0.2s'
                  }}
                >
                  Liste
                </button>
              </div>
            </div>
                </div>
              </div>
              
        {/* Barre de recherche et filtres avancés */}
        <div className="card" style={{ marginBottom: '32px', padding: '28px' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: '20px' 
          }}>
            <h2 style={{ 
              fontSize: '1.25rem', 
              fontWeight: 'bold', 
              color: '#111827',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <i className="fas fa-filter text-lg text-blue-600"></i>
              Filtres et Recherche
            </h2>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedStatus('');
                setSelectedCategory('');
                setSelectedPriority('');
              }}
              style={{
                padding: '8px 16px',
                backgroundColor: '#f3f4f6',
                color: '#374151',
                border: 'none',
                borderRadius: '6px',
                fontSize: '0.875rem',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
            >
              Réinitialiser
            </button>
              </div>
              
              <div style={{ 
                display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
            gap: '20px',
            alignItems: 'end'
          }}>
            {/* Recherche */}
                <div>
              <label style={{ 
                display: 'block', 
                fontSize: '0.875rem', 
                fontWeight: '500', 
                color: '#374151', 
                marginBottom: '8px' 
              }}>
                Recherche
              </label>
              <div style={{ position: 'relative' }}>
            <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-lg text-gray-400"></i>
                <input
                  type="text"
                  placeholder="Rechercher par titre, description ou ministère..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 12px 12px 40px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                  onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                />
                  </div>
                </div>
                
            {/* Filtre par statut */}
                <div>
              <label style={{ 
                display: 'block', 
                fontSize: '0.875rem', 
                fontWeight: '500', 
                color: '#374151', 
                marginBottom: '8px' 
              }}>
                Statut
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '0.875rem',
                  backgroundColor: 'white',
                  outline: 'none'
                }}
              >
                <option value="">Tous les statuts</option>
                <option value="completed">Terminé</option>
                <option value="in_progress">En Cours</option>
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
                <option value="delayed">Retardé</option>
                <option value="cancelled">Annulé</option>
              </select>
                  </div>

            {/* Filtre par catégorie */}
            <div>
              <label style={{ 
                display: 'block', 
                fontSize: '0.875rem', 
                fontWeight: '500', 
                color: '#374151', 
                marginBottom: '8px' 
              }}>
                Catégorie
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '0.875rem',
                  backgroundColor: 'white',
                  outline: 'none'
                }}
              >
                <option value="">Toutes les catégories</option>
                <option value="Éducation">Éducation</option>
                <option value="Santé">Santé</option>
                <option value="Infrastructure">Infrastructure</option>
                <option value="Gouvernance">Gouvernance</option>
                <option value="Agriculture">Agriculture</option>
              </select>
                  </div>
                
            {/* Filtre par priorité */}
                <div>
              <label style={{ 
                display: 'block', 
                fontSize: '0.875rem', 
                fontWeight: '500', 
                color: '#374151', 
                marginBottom: '8px' 
              }}>
                Priorité
              </label>
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '0.875rem',
                  backgroundColor: 'white',
                  outline: 'none'
                }}
              >
                <option value="">Toutes les priorités</option>
                <option value="high">Élevée</option>
                <option value="medium">Moyenne</option>
                <option value="low">Faible</option>
              </select>
                </div>
                
            {/* Tri */}
                <div>
              <label style={{ 
                display: 'block', 
                fontSize: '0.875rem', 
                fontWeight: '500', 
                color: '#374151', 
                marginBottom: '8px' 
              }}>
                Trier par
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    backgroundColor: 'white',
                    outline: 'none'
                  }}
                >
                  <option value="title">Titre</option>
                  <option value="status">Statut</option>
                  <option value="priority">Priorité</option>
                  <option value="progress">Progression</option>
                  <option value="date">Date cible</option>
                </select>
                <button
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  style={{
                    padding: '12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    color: '#374151',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                >
                  {sortOrder === 'asc' ? '↑' : '↓'}
                </button>
                  </div>
                </div>
              </div>
        </div>

        {/* Tableau de bord des statistiques */}
        <div className="card" style={{ marginBottom: '32px' }}>
          <h2 style={{ 
            fontSize: '1.5rem', 
            fontWeight: 'bold', 
            marginBottom: '24px', 
            color: '#111827',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <i className="fas fa-chart-bar text-lg text-blue-600"></i>
            Tableau de Bord des Engagements
          </h2>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '20px' 
          }}>
            <div style={{ 
              textAlign: 'center', 
              padding: '24px', 
              backgroundColor: '#f8fafc', 
              borderRadius: '12px',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ 
                fontSize: '2.75rem', 
                fontWeight: 'bold', 
                color: '#2563eb',
                marginBottom: '8px'
              }}>
                {statistics.total}
              </div>
              <div style={{ color: '#6b7280', fontSize: '1rem', fontWeight: '500' }}>
                Engagements Totaux
              </div>
            </div>
            
            <div style={{ 
              textAlign: 'center', 
              padding: '24px', 
              backgroundColor: '#f0fdf4', 
              borderRadius: '12px',
              border: '1px solid #dcfce7'
            }}>
              <div style={{ 
                fontSize: '2.75rem', 
                fontWeight: 'bold', 
                color: '#22c55e',
                marginBottom: '8px'
              }}>
                {statistics.completed}
              </div>
              <div style={{ color: '#6b7280', fontSize: '1rem', fontWeight: '500' }}>
                Terminés
              </div>
            </div>
            
            <div style={{ 
              textAlign: 'center', 
              padding: '24px', 
              backgroundColor: '#fef3c7', 
              borderRadius: '12px',
              border: '1px solid #fde68a'
            }}>
              <div style={{ 
                fontSize: '2.75rem', 
                fontWeight: 'bold', 
                color: '#f59e0b',
                marginBottom: '8px'
              }}>
                {statistics.inProgress}
              </div>
              <div style={{ color: '#6b7280', fontSize: '1rem', fontWeight: '500' }}>
                En Cours
              </div>
            </div>
            
            <div style={{ 
              textAlign: 'center', 
              padding: '24px', 
              backgroundColor: '#f1f5f9', 
              borderRadius: '12px',
              border: '1px solid #e2e8f0'
            }}>
              <div style={{ 
                fontSize: '2.75rem', 
                fontWeight: 'bold', 
                color: '#6b7280',
                marginBottom: '8px'
              }}>
                {Math.round(statistics.averageProgress)}%
              </div>
              <div style={{ color: '#6b7280', fontSize: '1rem', fontWeight: '500' }}>
                Progression Moyenne
              </div>
            </div>

            <div style={{ 
              textAlign: 'center', 
              padding: '24px', 
              backgroundColor: '#fef2f2', 
              borderRadius: '12px',
              border: '1px solid #fecaca'
            }}>
              <div style={{ 
                fontSize: '2.75rem', 
                fontWeight: 'bold', 
                color: '#ef4444',
                marginBottom: '8px'
              }}>
                {statistics.highPriority}
              </div>
              <div style={{ color: '#6b7280', fontSize: '1rem', fontWeight: '500' }}>
                Priorité Élevée
              </div>
            </div>

            <div style={{ 
              textAlign: 'center', 
              padding: '24px', 
              backgroundColor: '#f0f9ff', 
              borderRadius: '12px',
              border: '1px solid #bae6fd'
            }}>
              <div style={{ 
                fontSize: '2.75rem', 
                fontWeight: 'bold', 
                color: '#0ea5e9',
                marginBottom: '8px'
              }}>
                {statistics.verified}
              </div>
              <div style={{ color: '#6b7280', fontSize: '1rem', fontWeight: '500' }}>
                Vérifiés
              </div>
            </div>
          </div>
        </div>

        {/* En-tête des résultats */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: '16px' 
          }}>
            <div>
              <h2 style={{ 
                fontSize: '1.5rem', 
                fontWeight: 'bold', 
                color: '#111827',
                marginBottom: '4px'
              }}>
                Engagements Gouvernementaux
              </h2>
              <p style={{ 
                color: '#6b7280', 
                fontSize: '1rem' 
              }}>
                {filteredCommitments.length} engagement{filteredCommitments.length > 1 ? 's' : ''} trouvé{filteredCommitments.length > 1 ? 's' : ''}
                {filteredCommitments.length !== statistics.total && ` sur ${statistics.total} total`}
              </p>
            </div>
            
            {filteredCommitments.length !== statistics.total && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedStatus('');
                  setSelectedCategory('');
                  setSelectedPriority('');
                }}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#f3f4f6',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#e5e7eb';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                Effacer les filtres
              </button>
            )}
          </div>
        </div>

        {/* Affichage des engagements optimisé */}
        <div style={{ 
          display: viewMode === 'grid' ? 'grid' : 'flex',
          gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fit, minmax(400px, 1fr))' : 'none',
          flexDirection: viewMode === 'list' ? 'column' : 'row',
          gap: '24px' 
        }}>
          {filteredCommitments.map((commitment) => (
            <CommitmentCard
              key={commitment.id}
              commitment={commitment}
              viewMode={viewMode}
              getStatusColor={getStatusColor}
              getStatusText={getStatusText}
              getPriorityColor={getPriorityColor}
              getPriorityText={getPriorityText}
            />
          ))}
        </div>

        {/* Message d'état vide amélioré */}
        {filteredCommitments.length === 0 && (
          <div className="card" style={{ 
            textAlign: 'center', 
            padding: '60px 40px',
            backgroundColor: '#f8fafc',
            border: '2px dashed #d1d5db',
            borderRadius: '16px'
          }}>
            <div style={{ 
              fontSize: '4rem', 
              marginBottom: '24px', 
              color: '#9ca3af',
              opacity: '0.7'
            }}>
              <i className="fas fa-filter text-lg"></i>
            </div>
            <h3 style={{ 
              fontSize: '1.5rem', 
              fontWeight: 'bold', 
              marginBottom: '12px', 
              color: '#111827' 
            }}>
              Aucun engagement trouvé
            </h3>
            <p style={{ 
              color: '#6b7280', 
              marginBottom: '24px',
              fontSize: '1rem',
              maxWidth: '400px',
              margin: '0 auto 24px auto',
              lineHeight: '1.6'
            }}>
              Aucun engagement ne correspond à vos critères de recherche. 
              Essayez de modifier vos filtres ou votre terme de recherche.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedStatus('');
                  setSelectedCategory('');
                  setSelectedPriority('');
                }}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#2563eb',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#1d4ed8';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#2563eb';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                Effacer tous les filtres
              </button>
              <button
                onClick={() => setSearchTerm('')}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#f3f4f6',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#e5e7eb';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                Effacer la recherche
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Commitments;