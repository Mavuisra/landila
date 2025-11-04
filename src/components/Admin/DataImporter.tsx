import React, { useState } from 'react';
import { AccessibleButton } from '../Accessibility/AccessibleComponents';

interface Field {
  key: string;
  label: string;
  required?: boolean;
  type?: string;
}

interface DataImporterProps {
  fields: Field[];
  onImport: (data: any[], mapping: { [key: string]: string }) => Promise<void>;
  title: string;
  acceptedFormats?: string[];
}

const DataImporter: React.FC<DataImporterProps> = ({
  fields,
  onImport,
  title,
  acceptedFormats = ['.csv', '.json']
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<{ [key: string]: string }>({});
  const [step, setStep] = useState<'upload' | 'map' | 'preview' | 'import'>('upload');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importProgress, setImportProgress] = useState(0);

  const handleFileUpload = async (uploadedFile: File) => {
    setFile(uploadedFile);
    setError(null);
    setIsProcessing(true);

    try {
      const extension = uploadedFile.name.split('.').pop()?.toLowerCase();
      
      if (extension === 'csv') {
        await parseCSV(uploadedFile);
      } else if (extension === 'json') {
        await parseJSON(uploadedFile);
      } else {
        throw new Error('Format de fichier non supporté');
      }

      setStep('map');
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la lecture du fichier');
    } finally {
      setIsProcessing(false);
    }
  };

  const parseCSV = async (file: File) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const lines = text.split('\n').filter(line => line.trim());
          
          if (lines.length === 0) {
            reject(new Error('Fichier CSV vide'));
            return;
          }

          // Parse headers
          const headerLine = lines[0];
          const parsedHeaders = headerLine.split(',').map(h => h.trim().replace(/['"]/g, ''));
          setHeaders(parsedHeaders);

          // Parse data
          const data = lines.slice(1).map(line => {
            const values = line.split(',').map(v => v.trim().replace(/['"]/g, ''));
            const row: any = {};
            parsedHeaders.forEach((header, index) => {
              row[header] = values[index] || '';
            });
            return row;
          });

          setParsedData(data);
          resolve(data);
        } catch (err) {
          reject(err);
        }
      };

      reader.onerror = () => reject(new Error('Erreur de lecture du fichier'));
      reader.readAsText(file);
    });
  };

  const parseJSON = async (file: File) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const json = JSON.parse(text);
          
          if (!Array.isArray(json)) {
            reject(new Error('Le fichier JSON doit contenir un tableau'));
            return;
          }

          if (json.length === 0) {
            reject(new Error('Fichier JSON vide'));
            return;
          }

          // Extract headers from first object
          const parsedHeaders = Object.keys(json[0]);
          setHeaders(parsedHeaders);
          setParsedData(json);
          resolve(json);
        } catch (err) {
          reject(new Error('Fichier JSON invalide'));
        }
      };

      reader.onerror = () => reject(new Error('Erreur de lecture du fichier'));
      reader.readAsText(file);
    });
  };

  const handleMapping = (fieldKey: string, headerKey: string) => {
    setMapping({ ...mapping, [fieldKey]: headerKey });
  };

  const autoMap = () => {
    const newMapping: { [key: string]: string } = {};
    
    fields.forEach(field => {
      // Try exact match
      const exactMatch = headers.find(h => 
        h.toLowerCase() === field.key.toLowerCase() ||
        h.toLowerCase() === field.label.toLowerCase()
      );
      
      if (exactMatch) {
        newMapping[field.key] = exactMatch;
      } else {
        // Try partial match
        const partialMatch = headers.find(h =>
          h.toLowerCase().includes(field.key.toLowerCase()) ||
          field.key.toLowerCase().includes(h.toLowerCase())
        );
        
        if (partialMatch) {
          newMapping[field.key] = partialMatch;
        }
      }
    });

    setMapping(newMapping);
  };

  const validateMapping = (): boolean => {
    const requiredFields = fields.filter(f => f.required);
    const unmappedRequired = requiredFields.filter(f => !mapping[f.key]);
    
    if (unmappedRequired.length > 0) {
      setError(`Champs requis non mappés: ${unmappedRequired.map(f => f.label).join(', ')}`);
      return false;
    }

    return true;
  };

  const transformData = (): any[] => {
    return parsedData.map(row => {
      const transformed: any = {};
      Object.keys(mapping).forEach(fieldKey => {
        const headerKey = mapping[fieldKey];
        transformed[fieldKey] = row[headerKey];
      });
      return transformed;
    });
  };

  const handlePreview = () => {
    if (!validateMapping()) {
      return;
    }
    setStep('preview');
  };

  const handleImport = async () => {
    setIsProcessing(true);
    setImportProgress(0);
    setError(null);

    try {
      const transformedData = transformData();
      
      // Simulate progress
      for (let i = 0; i <= 100; i += 10) {
        setImportProgress(i);
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      await onImport(transformedData, mapping);
      setStep('upload');
      setFile(null);
      setParsedData([]);
      setHeaders([]);
      setMapping({});
      setImportProgress(100);
    } catch (err: any) {
      setError(err.message || 'Erreur lors de l\'importation');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      padding: '24px'
    }}>
      <h2 style={{
        fontSize: '1.5rem',
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: '24px'
      }}>
        {title}
      </h2>

      {/* Step 1: Upload */}
      {step === 'upload' && (
        <div>
          <div style={{
            border: '2px dashed #d1d5db',
            borderRadius: '8px',
            padding: '40px',
            textAlign: 'center',
            backgroundColor: '#f9fafb'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>
              <i className="fas fa-folder-open text-blue-500"></i>
            </div>
            <h3 style={{
              fontSize: '1.125rem',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '8px'
            }}>
              Importer des données
            </h3>
            <p style={{ color: '#6b7280', marginBottom: '16px' }}>
              Formats acceptés: {acceptedFormats.join(', ')}
            </p>
            <input
              type="file"
              accept={acceptedFormats.join(',')}
              onChange={(e) => e.target.files && handleFileUpload(e.target.files[0])}
              style={{ display: 'none' }}
              id="file-upload"
            />
            <label htmlFor="file-upload">
              <AccessibleButton
                onClick={() => document.getElementById('file-upload')?.click()}
                variant="primary"
                size="lg"
                disabled={isProcessing}
              >
                {isProcessing ? 'Chargement...' : 'Sélectionner un fichier'}
              </AccessibleButton>
            </label>
          </div>

          {error && (
            <div style={{
              marginTop: '16px',
              padding: '12px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '6px',
              color: '#dc2626',
              fontSize: '0.875rem'
            }}>
              {error}
            </div>
          )}
        </div>
      )}

      {/* Step 2: Mapping */}
      {step === 'map' && (
        <div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px'
          }}>
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#374151' }}>
                Mapper les champs
              </h3>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '4px' }}>
                {parsedData.length} lignes détectées
              </p>
            </div>
            <AccessibleButton
              onClick={autoMap}
              variant="secondary"
              size="sm"
            >
              <i className="fas fa-magic" style={{ marginRight: '8px' }}></i>
              Mapping automatique
            </AccessibleButton>
          </div>

          <div style={{
            display: 'grid',
            gap: '16px',
            marginBottom: '24px'
          }}>
            {fields.map(field => (
              <div key={field.key} style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto 1fr',
                alignItems: 'center',
                gap: '16px',
                padding: '16px',
                backgroundColor: '#f9fafb',
                borderRadius: '8px'
              }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#374151' }}>
                    {field.label}
                    {field.required && <span style={{ color: '#ef4444', marginLeft: '4px' }}>*</span>}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                    {field.key}
                  </div>
                </div>
                
                <div style={{ fontSize: '1.5rem' }}>→</div>
                
                <select
                  value={mapping[field.key] || ''}
                  onChange={(e) => handleMapping(field.key, e.target.value)}
                  style={{
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '0.875rem'
                  }}
                >
                  <option value="">Sélectionner...</option>
                  {headers.map(header => (
                    <option key={header} value={header}>
                      {header}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {error && (
            <div style={{
              marginBottom: '16px',
              padding: '12px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '6px',
              color: '#dc2626',
              fontSize: '0.875rem'
            }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px' }}>
            <AccessibleButton
              onClick={() => setStep('upload')}
              variant="secondary"
              size="md"
            >
              ← Retour
            </AccessibleButton>
            <AccessibleButton
              onClick={handlePreview}
              variant="primary"
              size="md"
            >
              Prévisualiser →
            </AccessibleButton>
          </div>
        </div>
      )}

      {/* Step 3: Preview */}
      {step === 'preview' && (
        <div>
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#374151' }}>
              Prévisualisation
            </h3>
            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '4px' }}>
              Vérifiez les données avant l'importation
            </p>
          </div>

          <div style={{ overflowX: 'auto', marginBottom: '24px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                  {fields.filter(f => mapping[f.key]).map(field => (
                    <th key={field.key} style={{
                      padding: '12px',
                      textAlign: 'left',
                      fontWeight: '600',
                      color: '#374151'
                    }}>
                      {field.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {transformData().slice(0, 5).map((row, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    {fields.filter(f => mapping[f.key]).map(field => (
                      <td key={field.key} style={{ padding: '12px', color: '#374151' }}>
                        {row[field.key] || '-'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {parsedData.length > 5 && (
              <div style={{
                padding: '12px',
                textAlign: 'center',
                fontSize: '0.875rem',
                color: '#6b7280',
                fontStyle: 'italic'
              }}>
                ... et {parsedData.length - 5} autres lignes
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <AccessibleButton
              onClick={() => setStep('map')}
              variant="secondary"
              size="md"
            >
              ← Retour
            </AccessibleButton>
            <AccessibleButton
              onClick={handleImport}
              variant="primary"
              size="md"
              disabled={isProcessing}
            >
              {isProcessing ? `Import en cours... ${importProgress}%` : 'Importer'}
            </AccessibleButton>
          </div>

          {importProgress > 0 && (
            <div style={{ marginTop: '16px' }}>
              <div style={{
                width: '100%',
                height: '8px',
                backgroundColor: '#e5e7eb',
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${importProgress}%`,
                  height: '100%',
                  backgroundColor: '#2563eb',
                  transition: 'width 0.3s'
                }} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DataImporter;
