import React, { useState, useRef } from 'react';
import { AccessibleButton } from '../Accessibility/AccessibleComponents';

interface MediaFile {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  thumbnail?: string;
  uploadedAt: Date;
  uploadedBy: string;
}

interface MediaManagerProps {
  onSelect?: (file: MediaFile) => void;
  multiple?: boolean;
  accept?: string;
  maxSize?: number; // in MB
}

const MediaManager: React.FC<MediaManagerProps> = ({
  onSelect,
  multiple = false,
  accept = 'image/*,application/pdf',
  maxSize = 10
}) => {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filter, setFilter] = useState<'all' | 'images' | 'documents'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileIcon = (type: string): string => {
    if (type.startsWith('image/')) return 'fas fa-image';
    if (type === 'application/pdf') return 'fas fa-file-pdf';
    if (type.startsWith('video/')) return 'fas fa-video';
    if (type.startsWith('audio/')) return 'fas fa-music';
    return 'fas fa-paperclip';
  };

  const handleFileUpload = async (uploadedFiles: FileList) => {
    setIsUploading(true);
    const newFiles: MediaFile[] = [];

    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i];
      
      // Validate file size
      if (file.size > maxSize * 1024 * 1024) {
        alert(`${file.name} dépasse la taille maximale de ${maxSize}MB`);
        continue;
      }

      const fileId = `file-${Date.now()}-${i}`;
      
      // Simulate upload with progress
      setUploadProgress(prev => ({ ...prev, [fileId]: 0 }));

      // Read file
      const reader = new FileReader();
      reader.onprogress = (e) => {
        if (e.lengthComputable) {
          const progress = (e.loaded / e.total) * 100;
          setUploadProgress(prev => ({ ...prev, [fileId]: progress }));
        }
      };

      reader.onload = (e) => {
        const url = e.target?.result as string;
        const newFile: MediaFile = {
          id: fileId,
          name: file.name,
          type: file.type,
          size: file.size,
          url: url,
          thumbnail: file.type.startsWith('image/') ? url : undefined,
          uploadedAt: new Date(),
          uploadedBy: 'Utilisateur actuel'
        };

        newFiles.push(newFile);
        setFiles(prev => [...prev, newFile]);
        setUploadProgress(prev => ({ ...prev, [fileId]: 100 }));
        
        // Remove progress after 1 second
        setTimeout(() => {
          setUploadProgress(prev => {
            const updated = { ...prev };
            delete updated[fileId];
            return updated;
          });
        }, 1000);
      };

      reader.readAsDataURL(file);
    }

    setIsUploading(false);
  };

  const handleFileSelect = (file: MediaFile) => {
    if (multiple) {
      const newSelected = new Set(selectedFiles);
      if (newSelected.has(file.id)) {
        newSelected.delete(file.id);
      } else {
        newSelected.add(file.id);
      }
      setSelectedFiles(newSelected);
    } else {
      if (onSelect) {
        onSelect(file);
      }
    }
  };

  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; fileId: string | null }>({
    isOpen: false,
    fileId: null
  });

  const handleDelete = (fileId: string) => {
    setDeleteConfirm({ isOpen: true, fileId });
  };

  const confirmDelete = () => {
    if (deleteConfirm.fileId) {
      setFiles(files.filter(f => f.id !== deleteConfirm.fileId));
      const newSelected = new Set(selectedFiles);
      newSelected.delete(deleteConfirm.fileId);
      setSelectedFiles(newSelected);
    }
    setDeleteConfirm({ isOpen: false, fileId: null });
  };

  const filteredFiles = files
    .filter(file => {
      if (filter === 'images') return file.type.startsWith('image/');
      if (filter === 'documents') return file.type === 'application/pdf' || !file.type.startsWith('image/');
      return true;
    })
    .filter(file => 
      searchTerm === '' || file.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      padding: '24px'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <h2 style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: '#111827',
          margin: 0
        }}>
          Gestionnaire de Médias
        </h2>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              padding: '8px 16px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '0.875rem',
              minWidth: '200px'
            }}
          />
          
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={accept}
            onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
            style={{ display: 'none' }}
          />
          
          <AccessibleButton
            onClick={() => fileInputRef.current?.click()}
            variant="primary"
            size="md"
            disabled={isUploading}
            ariaLabel="Télécharger des fichiers"
          >
            <i className="fas fa-upload" style={{ marginRight: '8px' }}></i>
            {isUploading ? 'Upload en cours...' : 'Télécharger'}
          </AccessibleButton>
        </div>
      </div>

      {/* Filters and View Options */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setFilter('all')}
            style={{
              padding: '6px 12px',
              backgroundColor: filter === 'all' ? '#2563eb' : '#f3f4f6',
              color: filter === 'all' ? 'white' : '#374151',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}
          >
            Tous ({files.length})
          </button>
          <button
            onClick={() => setFilter('images')}
            style={{
              padding: '6px 12px',
              backgroundColor: filter === 'images' ? '#2563eb' : '#f3f4f6',
              color: filter === 'images' ? 'white' : '#374151',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}
          >
            <i className="fas fa-image" style={{ marginRight: '8px' }}></i>
            Images ({files.filter(f => f.type.startsWith('image/')).length})
          </button>
          <button
            onClick={() => setFilter('documents')}
            style={{
              padding: '6px 12px',
              backgroundColor: filter === 'documents' ? '#2563eb' : '#f3f4f6',
              color: filter === 'documents' ? 'white' : '#374151',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}
          >
            <i className="fas fa-file-alt" style={{ marginRight: '8px' }}></i>
            Documents ({files.filter(f => !f.type.startsWith('image/')).length})
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setViewMode('grid')}
            style={{
              padding: '6px 12px',
              backgroundColor: viewMode === 'grid' ? '#2563eb' : '#f3f4f6',
              color: viewMode === 'grid' ? 'white' : '#374151',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
            title="Vue en grille"
          >
            ⊞
          </button>
          <button
            onClick={() => setViewMode('list')}
            style={{
              padding: '6px 12px',
              backgroundColor: viewMode === 'list' ? '#2563eb' : '#f3f4f6',
              color: viewMode === 'list' ? 'white' : '#374151',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
            title="Vue en liste"
          >
            ☰
          </button>
        </div>
      </div>

      {/* Upload Progress */}
      {Object.keys(uploadProgress).length > 0 && (
        <div style={{
          marginBottom: '16px',
          padding: '12px',
          backgroundColor: '#f0f9ff',
          borderRadius: '8px',
          border: '1px solid #bae6fd'
        }}>
          {Object.entries(uploadProgress).map(([fileId, progress]) => (
            <div key={fileId} style={{ marginBottom: '8px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '4px',
                fontSize: '0.75rem',
                color: '#0369a1'
              }}>
                <span>Upload en cours...</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div style={{
                width: '100%',
                height: '4px',
                backgroundColor: '#e0f2fe',
                borderRadius: '2px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${progress}%`,
                  height: '100%',
                  backgroundColor: '#0284c7',
                  transition: 'width 0.3s'
                }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Files Display */}
      {filteredFiles.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: '#6b7280'
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '16px' }}>
            <i className="fas fa-folder-open text-gray-400"></i>
          </div>
          <p style={{ fontSize: '1.125rem', marginBottom: '8px' }}>
            {searchTerm ? 'Aucun fichier trouvé' : 'Aucun fichier'}
          </p>
          <p style={{ fontSize: '0.875rem' }}>
            Commencez par télécharger des fichiers
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
          gap: '16px'
        }}>
          {filteredFiles.map(file => (
            <div
              key={file.id}
              onClick={() => handleFileSelect(file)}
              style={{
                position: 'relative',
                border: `2px solid ${selectedFiles.has(file.id) ? '#2563eb' : '#e5e7eb'}`,
                borderRadius: '8px',
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              {file.thumbnail ? (
                <img
                  src={file.thumbnail}
                  alt={file.name}
                  style={{
                    width: '100%',
                    height: '150px',
                    objectFit: 'cover',
                    backgroundColor: '#f3f4f6'
                  }}
                />
              ) : (
                <div style={{
                  width: '100%',
                  height: '150px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#f3f4f6',
                  fontSize: '3rem'
                }}>
                  <i className={`${getFileIcon(file.type)} text-gray-400`}></i>
                </div>
              )}
              
              <div style={{ padding: '8px' }}>
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  color: '#374151',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  marginBottom: '4px'
                }}>
                  {file.name}
                </div>
                <div style={{
                  fontSize: '0.625rem',
                  color: '#6b7280'
                }}>
                  {formatFileSize(file.size)}
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(file.id);
                }}
                style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  padding: '4px 8px',
                  backgroundColor: 'rgba(239, 68, 68, 0.9)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.75rem'
                }}
                title="Supprimer"
              >
                <i className="fas fa-trash"></i>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
                  Type
                </th>
                <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
                  Nom
                </th>
                <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
                  Taille
                </th>
                <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
                  Date
                </th>
                <th style={{ padding: '12px', textAlign: 'right', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredFiles.map(file => (
                <tr
                  key={file.id}
                  style={{
                    borderBottom: '1px solid #f3f4f6',
                    backgroundColor: selectedFiles.has(file.id) ? '#f0f9ff' : 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    if (!selectedFiles.has(file.id)) {
                      e.currentTarget.style.backgroundColor = '#f9fafb';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!selectedFiles.has(file.id)) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  <td style={{ padding: '12px', fontSize: '1.5rem' }}>
                    {getFileIcon(file.type)}
                  </td>
                  <td style={{ padding: '12px', fontSize: '0.875rem', color: '#374151' }}>
                    {file.name}
                  </td>
                  <td style={{ padding: '12px', fontSize: '0.875rem', color: '#6b7280' }}>
                    {formatFileSize(file.size)}
                  </td>
                  <td style={{ padding: '12px', fontSize: '0.875rem', color: '#6b7280' }}>
                    {file.uploadedAt.toLocaleDateString()}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button
                        onClick={() => handleFileSelect(file)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#3b82f6',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.75rem'
                        }}
                      >
                        Sélectionner
                      </button>
                      <button
                        onClick={() => handleDelete(file.id)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#ef4444',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.75rem'
                        }}
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Selected Files Summary */}
      {multiple && selectedFiles.size > 0 && (
        <div style={{
          marginTop: '24px',
          padding: '16px',
          backgroundColor: '#f0f9ff',
          borderRadius: '8px',
          border: '1px solid #bae6fd'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span style={{ fontSize: '0.875rem', color: '#0369a1', fontWeight: '500' }}>
              {selectedFiles.size} fichier(s) sélectionné(s)
            </span>
            <AccessibleButton
              onClick={() => {
                const selected = files.filter(f => selectedFiles.has(f.id));
                if (onSelect && selected.length > 0) {
                  selected.forEach(file => onSelect(file));
                }
              }}
              variant="primary"
              size="sm"
            >
              Confirmer la sélection
            </AccessibleButton>
          </div>
        </div>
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
              Êtes-vous sûr de vouloir supprimer ce fichier ? Cette action est irréversible.
            </p>
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end'
            }}>
              <AccessibleButton
                onClick={() => setDeleteConfirm({ isOpen: false, fileId: null })}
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
    </div>
  );
};

export default MediaManager;
