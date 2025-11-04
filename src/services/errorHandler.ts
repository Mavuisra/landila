import { ApiError } from '../types';

export interface ErrorNotification {
  type: 'error' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  duration?: number;
}

/**
 * Service de gestion centralisée des erreurs
 */
class ErrorHandler {
  private notifications: ErrorNotification[] = [];
  private listeners: ((notifications: ErrorNotification[]) => void)[] = [];

  /**
   * Ajouter un listener pour les notifications
   */
  addListener(listener: (notifications: ErrorNotification[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Notifier les listeners
   */
  private notify() {
    this.listeners.forEach(listener => listener([...this.notifications]));
  }

  /**
   * Ajouter une notification
   */
  addNotification(notification: ErrorNotification) {
    this.notifications.push(notification);
    this.notify();

    // Auto-suppression après la durée spécifiée
    if (notification.duration) {
      setTimeout(() => {
        this.removeNotification(notification);
      }, notification.duration);
    }
  }

  /**
   * Supprimer une notification
   */
  removeNotification(notification: ErrorNotification) {
    this.notifications = this.notifications.filter(n => n !== notification);
    this.notify();
  }

  /**
   * Vider toutes les notifications
   */
  clearNotifications() {
    this.notifications = [];
    this.notify();
  }

  /**
   * Gérer une erreur API
   */
  handleApiError(error: ApiError, context?: string) {
    console.error('API Error:', error, context);

    let title = 'Erreur API';
    let message = error.detail || 'Une erreur inattendue s\'est produite';

    // Gestion des erreurs spécifiques
    if (error.detail) {
      if (error.detail.includes('401')) {
        title = 'Non autorisé';
        message = 'Votre session a expiré. Veuillez vous reconnecter.';
      } else if (error.detail.includes('403')) {
        title = 'Accès refusé';
        message = 'Vous n\'avez pas les permissions nécessaires pour cette action.';
      } else if (error.detail.includes('404')) {
        title = 'Ressource non trouvée';
        message = 'La ressource demandée n\'existe pas.';
      } else if (error.detail.includes('500')) {
        title = 'Erreur serveur';
        message = 'Une erreur interne du serveur s\'est produite.';
      }
    }

    // Gestion des erreurs de validation
    if (error.non_field_errors) {
      message = Array.isArray(error.non_field_errors) 
        ? error.non_field_errors.join(', ')
        : error.non_field_errors;
    }

    this.addNotification({
      type: 'error',
      title,
      message,
      duration: 5000,
    });
  }

  /**
   * Gérer une erreur réseau
   */
  handleNetworkError(error: any, context?: string) {
    console.error('Network Error:', error, context);

    this.addNotification({
      type: 'error',
      title: 'Erreur de connexion',
      message: 'Impossible de se connecter au serveur. Vérifiez votre connexion internet.',
      duration: 5000,
    });
  }

  /**
   * Gérer une erreur de validation
   */
  handleValidationError(errors: Record<string, string[]>, context?: string) {
    console.error('Validation Error:', errors, context);

    const errorMessages = Object.entries(errors)
      .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
      .join('; ');

    this.addNotification({
      type: 'warning',
      title: 'Erreur de validation',
      message: errorMessages,
      duration: 7000,
    });
  }

  /**
   * Afficher un message de succès
   */
  showSuccess(message: string, title: string = 'Succès') {
    this.addNotification({
      type: 'success',
      title,
      message,
      duration: 3000,
    });
  }

  /**
   * Afficher un message d'information
   */
  showInfo(message: string, title: string = 'Information') {
    this.addNotification({
      type: 'info',
      title,
      message,
      duration: 4000,
    });
  }

  /**
   * Afficher un avertissement
   */
  showWarning(message: string, title: string = 'Avertissement') {
    this.addNotification({
      type: 'warning',
      title,
      message,
      duration: 5000,
    });
  }

  /**
   * Obtenir les notifications actuelles
   */
  getNotifications(): ErrorNotification[] {
    return [...this.notifications];
  }
}

export const errorHandler = new ErrorHandler();
export default errorHandler;





