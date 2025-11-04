import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import CRUDTable from '../components/Admin/CRUDTable';
import CRUDForm from '../components/Admin/CRUDForm';
import DataImporter from '../components/Admin/DataImporter';
import ValidationWorkflow from '../components/Admin/ValidationWorkflow';
import MediaManager from '../components/Admin/MediaManager';
import Notification from '../components/Admin/Notification';
import LoadingSpinner from '../components/Admin/LoadingSpinner';
import { AccessibleButton } from '../components/Accessibility/AccessibleComponents';
import apiService from '../services/api';

const Admin: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'commitments' | 'ministries' | 'ministers' | 'import' | 'media'>('commitments');
  const [commitments, setCommitments] = useState<any[]>([]);
  const [ministries, setMinistries] = useState<any[]>([]);
  const [ministers, setMinisters] = useState<any[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [commitmentCategoryOptions, setCommitmentCategoryOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [notification, setNotification] = useState<{
    type: 'success' | 'error' | 'info' | 'warning';
    message: string;
    isVisible: boolean;
  }>({
    type: 'info',
    message: '',
    isVisible: false
  });

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const showNotification = (type: 'success' | 'error' | 'info' | 'warning', message: string) => {
    setNotification({ type, message, isVisible: true });
  };

  const hideNotification = () => {
    setNotification(prev => ({ ...prev, isVisible: false }));
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'commitments') {
        const response = await apiService.getCommitments();
        setCommitments(response.results || []);
        console.log('Commitments loaded:', response.results?.length || 0);
        try {
          const categoriesRes = await apiService.getCommitmentCategories();
          const opts = (categoriesRes.results || []).map((c: any) => ({ value: String(c.id), label: c.name }));
          setCommitmentCategoryOptions(opts);
        } catch (e) {
          console.warn('Unable to load commitment categories', e);
        }
      } else if (activeTab === 'ministries') {
        const response = await apiService.getMinistries();
        setMinistries(response.results || []);
        console.log('Ministries loaded:', response.results?.length || 0);
      } else if (activeTab === 'ministers') {
        const response = await apiService.getMinisters();
        setMinisters(response.results || []);
        console.log('Ministers loaded:', response.results?.length || 0);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      showNotification('error', 'Erreur lors du chargement des données');
    } finally {
      setIsLoading(false);
    }
  };

  // Configuration des champs pour les engagements
  const commitmentFields = [
    { key: 'title', label: 'Titre', type: 'text' as const, required: true },
    { key: 'description', label: 'Description', type: 'textarea' as const, required: true },
    { key: 'commitment_type', label: 'Type', type: 'select' as const, required: true, options: [
      { value: 'electoral', label: 'Électoral' },
      { value: 'policy', label: 'Politique' },
      { value: 'program', label: 'Programme' },
      { value: 'international', label: 'International' }
    ]},
    { key: 'status', label: 'Statut', type: 'select' as const, required: true, options: [
      { value: 'draft', label: 'Brouillon' },
      { value: 'published', label: 'Publié' },
      { value: 'in_progress', label: 'En cours' },
      { value: 'completed', label: 'Terminé' }
    ]},
    { key: 'priority', label: 'Priorité', type: 'select' as const, required: true, options: [
      { value: 'low', label: 'Faible' },
      { value: 'medium', label: 'Moyenne' },
      { value: 'high', label: 'Élevée' },
      { value: 'critical', label: 'Critique' }
    ]},
    { key: 'announcement_date', label: 'Date d\'annonce', type: 'date' as const, required: true },
    { key: 'start_date', label: 'Date de début', type: 'date' as const, required: true },
    { key: 'target_date', label: 'Date cible', type: 'date' as const, required: true },
    { key: 'category', label: 'Catégorie', type: 'select' as const, required: true, options: commitmentCategoryOptions },
    { key: 'responsible_ministry', label: 'Ministère responsable', type: 'text' as const },
    { key: 'is_public', label: 'Public', type: 'checkbox' as const, helpText: 'Rendre visible au public' }
  ];

  // Configuration des champs pour les ministères
  const ministryFields = [
    { key: 'name', label: 'Nom', type: 'text' as const, required: true },
    { key: 'acronym', label: 'Acronyme', type: 'text' as const, required: true },
    { key: 'description', label: 'Description', type: 'textarea' as const, required: true },
    { key: 'mission', label: 'Mission', type: 'textarea' as const },
    { key: 'vision', label: 'Vision', type: 'textarea' as const },
    { key: 'website', label: 'Site Web', type: 'text' as const },
    { key: 'email', label: 'Email', type: 'email' as const },
    { key: 'phone', label: 'Téléphone', type: 'text' as const },
    { key: 'logo', label: 'Logo', type: 'file' as const, helpText: 'Formats acceptés: JPG, PNG (max 2MB)' },
    { key: 'is_active', label: 'Actif', type: 'checkbox' as const }
  ];

  // Configuration des champs pour les ministres
  const ministerFields = [
    { key: 'first_name', label: 'Prénom', type: 'text' as const, required: true },
    { key: 'last_name', label: 'Nom', type: 'text' as const, required: true },
    { key: 'gender', label: 'Genre', type: 'select' as const, required: true, options: [
      { value: 'M', label: 'Masculin' },
      { value: 'F', label: 'Féminin' }
    ]},
    { key: 'birth_date', label: 'Date de naissance', type: 'date' as const },
    { key: 'birth_place', label: 'Lieu de naissance', type: 'text' as const },
    { key: 'education', label: 'Formation', type: 'textarea' as const },
    { key: 'experience', label: 'Expérience', type: 'textarea' as const },
    { key: 'biography', label: 'Biographie', type: 'textarea' as const },
    { key: 'photo', label: 'Photo', type: 'file' as const, helpText: 'Format JPG/PNG (max 5MB)' },
    { key: 'is_current', label: 'En fonction', type: 'checkbox' as const }
  ];

  const handleCreate = () => {
    setFormMode('create');
    setSelectedItem(null);
    setIsFormOpen(true);
  };

  const handleEdit = (item: any) => {
    setFormMode('edit');
    if (activeTab === 'commitments') {
      const normalized = {
        ...item,
        category: item?.category?.id ? String(item.category.id) : (item?.category ? String(item.category) : ''),
      };
      setSelectedItem(normalized);
    } else {
      setSelectedItem(item);
    }
    setIsFormOpen(true);
  };

  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; item: any | null }>({
    isOpen: false,
    item: null
  });

  const handleDelete = async (item: any) => {
    setDeleteConfirm({ isOpen: true, item });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.item) return;

    try {
      if (activeTab === 'commitments') {
        await apiService.deleteCommitment(deleteConfirm.item.id);
        showNotification('success', 'Engagement supprimé avec succès');
      } else if (activeTab === 'ministries') {
        await apiService.deleteMinistry(deleteConfirm.item.id);
        showNotification('success', 'Ministère supprimé avec succès');
      } else if (activeTab === 'ministers') {
        await apiService.deleteMinister(deleteConfirm.item.id);
        showNotification('success', 'Ministre supprimé avec succès');
      }
      await loadData();
      setDeleteConfirm({ isOpen: false, item: null });
    } catch (error) {
      console.error('Error deleting:', error);
      showNotification('error', 'Erreur lors de la suppression');
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (formMode === 'create') {
        if (activeTab === 'commitments') {
          const payload = { ...data, category: data.category ? parseInt(data.category, 10) : undefined };
          await apiService.createCommitment(payload);
          showNotification('success', 'Engagement créé avec succès');
        } else if (activeTab === 'ministries') {
          await apiService.createMinistry(data);
          showNotification('success', 'Ministère créé avec succès');
        } else if (activeTab === 'ministers') {
          await apiService.createMinister(data);
          showNotification('success', 'Ministre créé avec succès');
        }
      } else {
        if (activeTab === 'commitments') {
          const payload = { ...data, category: data.category ? parseInt(data.category, 10) : undefined };
          await apiService.updateCommitment(selectedItem.id, payload);
          showNotification('success', 'Engagement modifié avec succès');
        } else if (activeTab === 'ministries') {
          await apiService.updateMinistry(selectedItem.id, data);
          showNotification('success', 'Ministère modifié avec succès');
        } else if (activeTab === 'ministers') {
          await apiService.updateMinister(selectedItem.id, data);
          showNotification('success', 'Ministre modifié avec succès');
        }
      }
      await loadData();
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error submitting form:', error);
      showNotification('error', 'Erreur lors de la sauvegarde');
      throw error;
    }
  };

  const handleImport = async (data: any[], mapping: any) => {
    try {
      // API call to import data
      console.log('Importing data:', data);
      await loadData();
    } catch (error) {
      console.error('Error importing:', error);
      throw error;
    }
  };

  const handleStatusChange = async (item: any, newStatus: string, comment?: string) => {
    try {
      // API call to update status
      console.log('Changing status:', item, newStatus, comment);
      await loadData();
    } catch (error) {
      console.error('Error changing status:', error);
      throw error;
    }
  };

  // Check permissions
  const canEdit = user?.role === 'admin' || user?.role === 'editor';
  const canApprove = user?.role === 'admin' || user?.role === 'analyst';
  const canPublish = user?.role === 'admin';

  // Show access denied if user doesn't have admin/editor/analyst role
  if (!user || !['admin', 'editor', 'analyst'].includes(user.role || '')) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          padding: '40px',
          textAlign: 'center',
          maxWidth: '500px'
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '20px' }}>
            <i className="fas fa-lock text-red-500"></i>
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', marginBottom: '16px' }}>
            Accès non autorisé
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '24px' }}>
            Vous n'avez pas les permissions nécessaires pour accéder au panneau d'administration.
          </p>
          <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginBottom: '24px' }}>
            Rôles autorisés : Admin, Editor, Analyst
          </p>
          <div style={{
            padding: '16px',
            backgroundColor: '#fef3c7',
            borderRadius: '8px',
            border: '1px solid #f59e0b',
            marginBottom: '24px'
          }}>
            <p style={{ fontSize: '0.875rem', color: '#92400e', margin: 0 }}>
              <strong>Comptes de test disponibles :</strong><br/>
              • Admin : admin@landila.cd / admin123<br/>
              • Editor : editor@landila.cd / editor123<br/>
              • Analyst : analyst@landila.cd / analyst123
            </p>
          </div>
          <a
            href="/"
            style={{
              display: 'inline-block',
              padding: '12px 24px',
              backgroundColor: '#2563eb',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '6px',
              fontWeight: '500'
            }}
          >
            Retour à l'accueil
          </a>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* Header */}
      <div style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '20px',
        marginBottom: '24px'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{
            fontSize: '2rem',
            fontWeight: 'bold',
            color: '#111827',
            marginBottom: '8px'
          }}>
            Panneau d'Administration
          </h1>
          <p style={{ color: '#6b7280', fontSize: '1rem' }}>
            Gérez les données de l'application Landila
          </p>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        {/* Tabs */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '24px',
          borderBottom: '2px solid #e5e7eb',
          overflowX: 'auto'
        }}>
          {[
            { key: 'commitments', label: 'Engagements', icon: 'fas fa-clipboard-list' },
            { key: 'ministries', label: 'Ministères', icon: 'fas fa-building' },
            { key: 'ministers', label: 'Ministres', icon: 'fas fa-user-tie' },
            { key: 'import', label: 'Import', icon: 'fas fa-download' },
            { key: 'media', label: 'Médias', icon: 'fas fa-images' }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              style={{
                padding: '12px 24px',
                border: 'none',
                borderBottom: `3px solid ${activeTab === tab.key ? '#2563eb' : 'transparent'}`,
                backgroundColor: activeTab === tab.key ? '#eff6ff' : 'transparent',
                color: activeTab === tab.key ? '#2563eb' : '#6b7280',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '600',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap'
              }}
            >
              <i className={`${tab.icon} text-lg`} style={{ marginRight: '8px' }}></i>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'commitments' && (
          <div>
            {/* Debug Info */}
            <div style={{
              padding: '12px',
              backgroundColor: '#f0f9ff',
              border: '1px solid #bae6fd',
              borderRadius: '8px',
              marginBottom: '16px',
              fontSize: '0.875rem'
            }}>
              <strong>Debug:</strong> {commitments.length} engagements chargés
              {isLoading && <span style={{ color: '#2563eb', marginLeft: '8px' }}>⏳ Chargement...</span>}
            </div>

            {/* Loading Spinner */}
            {isLoading && (
              <div style={{ marginBottom: '20px' }}>
                <LoadingSpinner size="md" text="Chargement des engagements..." />
              </div>
            )}

            <CRUDTable
              data={commitments}
              columns={[
                { key: 'title', label: 'Titre' },
                { key: 'commitment_type', label: 'Type' },
                { 
                  key: 'status', 
                  label: 'Statut',
                  render: (value) => (
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      backgroundColor: value === 'published' ? '#dcfce7' :
                                      value === 'in_progress' ? '#fef3c7' : '#f3f4f6',
                      color: value === 'published' ? '#166534' :
                             value === 'in_progress' ? '#92400e' : '#6b7280'
                    }}>
                      {value}
                    </span>
                  )
                },
                { key: 'priority', label: 'Priorité' },
                { key: 'target_date', label: 'Date cible' }
              ]}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onCreate={handleCreate}
              title="Gestion des Engagements"
              loading={isLoading}
            />

            {selectedItem && (
              <div style={{ marginTop: '24px' }}>
                <ValidationWorkflow
                  currentStatus={selectedItem.status}
                  onStatusChange={(newStatus, comment) => handleStatusChange(selectedItem, newStatus, comment)}
                  item={selectedItem}
                  canEdit={canEdit}
                  canApprove={canApprove}
                  canPublish={canPublish}
                  history={[
                    { status: 'draft', user: 'Admin', timestamp: new Date().toISOString(), comment: 'Création initiale' },
                    { status: 'pending_review', user: 'Editor', timestamp: new Date().toISOString(), comment: 'Soumis pour révision' }
                  ]}
                />
              </div>
            )}
          </div>
        )}

        {activeTab === 'ministries' && (
          <CRUDTable
            data={ministries}
            columns={[
              { key: 'name', label: 'Nom' },
              { key: 'acronym', label: 'Acronyme' },
              { 
                key: 'is_active', 
                label: 'Statut',
                render: (value) => (
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    backgroundColor: value ? '#dcfce7' : '#fee2e2',
                    color: value ? '#166534' : '#991b1b'
                  }}>
                    {value ? 'Actif' : 'Inactif'}
                  </span>
                )
              },
              { key: 'website', label: 'Site Web' }
            ]}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onCreate={handleCreate}
            title="Gestion des Ministères"
            loading={isLoading}
          />
        )}

        {activeTab === 'ministers' && (
          <CRUDTable
            data={ministers}
            columns={[
              { key: 'first_name', label: 'Prénom' },
              { key: 'last_name', label: 'Nom' },
              { key: 'gender', label: 'Genre' },
              { 
                key: 'is_current', 
                label: 'En fonction',
                render: (value) => (
                  <i className={value ? 'fas fa-check text-green-500' : 'fas fa-times text-red-500'}></i>
                )
              }
            ]}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onCreate={handleCreate}
            title="Gestion des Ministres"
            loading={isLoading}
          />
        )}

        {activeTab === 'import' && (
          <div>
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: 'bold',
              color: '#111827',
              marginBottom: '24px'
            }}>
              Importer des données
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '24px',
              marginBottom: '24px'
            }}>
              <div style={{
                padding: '20px',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                backgroundColor: '#f9fafb'
              }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '12px' }}>
                  Engagements
                </h3>
                <DataImporter
                  fields={commitmentFields}
                  onImport={handleImport}
                  title=""
                  acceptedFormats={['.csv', '.json']}
                />
              </div>
              <div style={{
                padding: '20px',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                backgroundColor: '#f9fafb'
              }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '12px' }}>
                  Ministères
                </h3>
                <DataImporter
                  fields={ministryFields}
                  onImport={handleImport}
                  title=""
                  acceptedFormats={['.csv', '.json']}
                />
              </div>
              <div style={{
                padding: '20px',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                backgroundColor: '#f9fafb'
              }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '12px' }}>
                  Ministres
                </h3>
                <DataImporter
                  fields={ministerFields}
                  onImport={handleImport}
                  title=""
                  acceptedFormats={['.csv', '.json']}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'media' && (
          <MediaManager
            onSelect={(file) => console.log('File selected:', file)}
            multiple={true}
            accept="image/*,application/pdf"
            maxSize={10}
          />
        )}
      </div>

      {/* Form Modal */}
      {isFormOpen && (
        <CRUDForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSubmit={handleFormSubmit}
          fields={
            activeTab === 'commitments' ? commitmentFields :
            activeTab === 'ministries' ? ministryFields :
            ministerFields
          }
          initialData={selectedItem}
          title={
            formMode === 'create'
              ? `Créer ${activeTab === 'commitments' ? 'un engagement' : activeTab === 'ministries' ? 'un ministère' : 'un ministre'}`
              : `Modifier ${activeTab === 'commitments' ? 'l\'engagement' : activeTab === 'ministries' ? 'le ministère' : 'le ministre'}`
          }
          mode={formMode}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm.isOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            maxWidth: '400px',
            width: '90%',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
          }}>
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: 'bold',
              color: '#111827',
              marginBottom: '16px'
            }}>
              Confirmer la suppression
            </h3>
            <p style={{
              fontSize: '0.875rem',
              color: '#6b7280',
              marginBottom: '24px'
            }}>
              Êtes-vous sûr de vouloir supprimer cet élément ? Cette action est irréversible.
            </p>
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end'
            }}>
              <AccessibleButton
                onClick={() => setDeleteConfirm({ isOpen: false, item: null })}
                variant="secondary"
                size="md"
              >
                Annuler
              </AccessibleButton>
              <AccessibleButton
                onClick={confirmDelete}
                variant="danger"
                size="md"
              >
                Supprimer
              </AccessibleButton>
            </div>
          </div>
        </div>
      )}

      {/* Notification */}
      <Notification
        type={notification.type}
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={hideNotification}
      />
    </div>
  );
};

export default Admin;
