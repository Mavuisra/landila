import React, { useState } from 'react';
import { AccessibleButton } from '../Accessibility/AccessibleComponents';

interface WorkflowStep {
  status: 'draft' | 'pending_review' | 'approved' | 'rejected' | 'published';
  label: string;
  color: string;
  icon: string;
}

interface ValidationWorkflowProps {
  currentStatus: string;
  onStatusChange: (newStatus: string, comment?: string) => Promise<void>;
  item: any;
  canEdit?: boolean;
  canApprove?: boolean;
  canPublish?: boolean;
  history?: Array<{
    status: string;
    user: string;
    timestamp: string;
    comment?: string;
  }>;
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  { status: 'draft', label: 'Brouillon', color: '#6b7280', icon: 'fas fa-edit' },
  { status: 'pending_review', label: 'En révision', color: '#f59e0b', icon: 'fas fa-eye' },
  { status: 'approved', label: 'Approuvé', color: '#22c55e', icon: 'fas fa-check' },
  { status: 'rejected', label: 'Rejeté', color: '#ef4444', icon: 'fas fa-times' },
  { status: 'published', label: 'Publié', color: '#2563eb', icon: 'fas fa-rocket' }
];

const ValidationWorkflow: React.FC<ValidationWorkflowProps> = ({
  currentStatus,
  onStatusChange,
  item,
  canEdit = false,
  canApprove = false,
  canPublish = false,
  history = []
}) => {
  const [showCommentDialog, setShowCommentDialog] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getCurrentStep = () => {
    return WORKFLOW_STEPS.find(step => step.status === currentStatus) || WORKFLOW_STEPS[0];
  };

  const getAvailableActions = () => {
    const actions: Array<{
      status: string;
      label: string;
      variant: 'primary' | 'secondary' | 'danger';
      icon: string;
      requiresComment?: boolean;
    }> = [];

    switch (currentStatus) {
      case 'draft':
        if (canEdit) {
        actions.push({
          status: 'pending_review',
          label: 'Soumettre pour révision',
          variant: 'primary',
          icon: 'fas fa-paper-plane'
        });
        }
        break;

      case 'pending_review':
        if (canApprove) {
          actions.push({
            status: 'approved',
            label: 'Approuver',
            variant: 'primary',
            icon: 'fas fa-check'
          });
          actions.push({
            status: 'rejected',
            label: 'Rejeter',
            variant: 'danger',
            icon: 'fas fa-times',
            requiresComment: true
          });
        }
        if (canEdit) {
          actions.push({
            status: 'draft',
            label: 'Retourner au brouillon',
            variant: 'secondary',
            icon: 'fas fa-undo'
          });
        }
        break;

      case 'approved':
        if (canPublish) {
          actions.push({
            status: 'published',
            label: 'Publier',
            variant: 'primary',
            icon: 'fas fa-rocket'
          });
        }
        if (canApprove) {
          actions.push({
            status: 'pending_review',
            label: 'Réouvrir',
            variant: 'secondary',
            icon: 'fas fa-unlock'
          });
        }
        break;

      case 'rejected':
        if (canEdit) {
          actions.push({
            status: 'draft',
            label: 'Recommencer',
            variant: 'primary',
            icon: 'fas fa-redo'
          });
        }
        break;

      case 'published':
        if (canPublish) {
          actions.push({
            status: 'approved',
            label: 'Dépublier',
            variant: 'danger',
            icon: 'fas fa-arrow-down',
            requiresComment: true
          });
        }
        break;
    }

    return actions;
  };

  const handleActionClick = (status: string, requiresComment: boolean) => {
    setPendingStatus(status);
    if (requiresComment) {
      setShowCommentDialog(true);
    } else {
      handleStatusChange(status);
    }
  };

  const handleStatusChange = async (newStatus: string, commentText?: string) => {
    setIsSubmitting(true);
    try {
      await onStatusChange(newStatus, commentText || comment);
      setShowCommentDialog(false);
      setComment('');
      setPendingStatus(null);
    } catch (error) {
      console.error('Error changing status:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentStep = getCurrentStep();
  const actions = getAvailableActions();

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      padding: '24px'
    }}>
      {/* Current Status */}
      <div style={{ marginBottom: '24px' }}>
        <h3 style={{
          fontSize: '1.125rem',
          fontWeight: '600',
          color: '#374151',
          marginBottom: '16px'
        }}>
          État actuel
        </h3>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '12px 20px',
          backgroundColor: `${currentStep.color}20`,
          border: `2px solid ${currentStep.color}`,
          borderRadius: '8px',
          fontSize: '1rem',
          fontWeight: '600',
          color: currentStep.color
        }}>
          <i className={`${currentStep.icon} text-2xl`} style={{ color: currentStep.color }}></i>
          {currentStep.label}
        </div>
      </div>

      {/* Workflow Timeline */}
      <div style={{ marginBottom: '24px' }}>
        <h3 style={{
          fontSize: '1.125rem',
          fontWeight: '600',
          color: '#374151',
          marginBottom: '16px'
        }}>
          Workflow
        </h3>
        <div style={{
          display: 'flex',
          gap: '8px',
          flexWrap: 'wrap'
        }}>
          {WORKFLOW_STEPS.map((step, index) => (
            <div
              key={step.status}
              style={{
                flex: 1,
                minWidth: '120px',
                padding: '12px',
                textAlign: 'center',
                backgroundColor: step.status === currentStatus ? `${step.color}20` : '#f9fafb',
                border: `2px solid ${step.status === currentStatus ? step.color : '#e5e7eb'}`,
                borderRadius: '8px',
                opacity: step.status === currentStatus ? 1 : 0.6,
                transition: 'all 0.2s'
              }}
            >
              <i className={`${step.icon} text-2xl`} style={{ color: step.status === currentStatus ? step.color : '#6b7280' }}></i>
              <div style={{
                fontSize: '0.75rem',
                fontWeight: '600',
                color: step.status === currentStatus ? step.color : '#6b7280'
              }}>
                {step.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Available Actions */}
      {actions.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{
            fontSize: '1.125rem',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '16px'
          }}>
            Actions disponibles
          </h3>
          <div style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap'
          }}>
            {actions.map(action => (
              <AccessibleButton
                key={action.status}
                onClick={() => handleActionClick(action.status, action.requiresComment || false)}
                variant={action.variant}
                size="md"
                disabled={isSubmitting}
              >
                <i className={`${action.icon} text-sm`} style={{ marginRight: '8px' }}></i>
                {action.label}
              </AccessibleButton>
            ))}
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div>
          <h3 style={{
            fontSize: '1.125rem',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '16px'
          }}>
            Historique
          </h3>
          <div style={{
            maxHeight: '300px',
            overflowY: 'auto',
            backgroundColor: '#f9fafb',
            borderRadius: '8px',
            padding: '16px'
          }}>
            {history.map((entry, index) => {
              const step = WORKFLOW_STEPS.find(s => s.status === entry.status);
              return (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    gap: '16px',
                    marginBottom: '16px',
                    paddingBottom: '16px',
                    borderBottom: index < history.length - 1 ? '1px solid #e5e7eb' : 'none'
                  }}
                >
                  <div style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: step?.color || '#6b7280',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.25rem',
                    flexShrink: 0
                  }}>
                    <i className={`${step?.icon || 'fas fa-clipboard-list'} text-lg`}></i>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '4px'
                    }}>
                      {step?.label || entry.status}
                    </div>
                    <div style={{
                      fontSize: '0.75rem',
                      color: '#6b7280',
                      marginBottom: '4px'
                    }}>
                      {entry.user} • {new Date(entry.timestamp).toLocaleString()}
                    </div>
                    {entry.comment && (
                      <div style={{
                        fontSize: '0.875rem',
                        color: '#374151',
                        padding: '8px',
                        backgroundColor: 'white',
                        borderRadius: '4px',
                        marginTop: '8px'
                      }}>
                        {entry.comment}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Comment Dialog */}
      {showCommentDialog && (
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
            maxWidth: '500px',
            width: '90%',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
          }}>
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: 'bold',
              color: '#111827',
              marginBottom: '16px'
            }}>
              Ajouter un commentaire
            </h3>
            <p style={{
              fontSize: '0.875rem',
              color: '#6b7280',
              marginBottom: '16px'
            }}>
              Veuillez expliquer la raison de ce changement de statut.
            </p>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Entrez votre commentaire..."
              rows={4}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '0.875rem',
                marginBottom: '16px',
                resize: 'vertical'
              }}
            />
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end'
            }}>
              <AccessibleButton
                onClick={() => {
                  setShowCommentDialog(false);
                  setComment('');
                  setPendingStatus(null);
                }}
                variant="secondary"
                size="md"
                disabled={isSubmitting}
              >
                Annuler
              </AccessibleButton>
              <AccessibleButton
                onClick={() => pendingStatus && handleStatusChange(pendingStatus, comment)}
                variant="primary"
                size="md"
                disabled={isSubmitting || !comment.trim()}
              >
                {isSubmitting ? 'Envoi...' : 'Confirmer'}
              </AccessibleButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ValidationWorkflow;
