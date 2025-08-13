import React, { useState, useEffect, useRef } from 'react';
import PromptBuilder from './PromptBuilder.jsx';
import ToolboxPanel from './ToolboxPanel.jsx';
import FilePreview from '../contents/FilePreview.jsx';
import { fileSystemUtils } from '../file_exporer_utiities/FileSystemUtils.js';
import './PromptingToolsPanelSimple.css';
import './PromptBuilder.css';
import './ToolboxPanel.css';

const PromptingToolsPanel = ({ isVisible, onToggle, onSendToChatbot, files, selectedFile, onFileSelect }) => {
  const [activeTab, setActiveTab] = useState('files');
  const [promptElements, setPromptElements] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [marketingFiles, setMarketingFiles] = useState([]);
  const [internalSelectedFile, setInternalSelectedFile] = useState(null);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const panelRef = useRef(null);

  // Usar selectedFile de props si está disponible, sino usar el interno
  const currentSelectedFile = selectedFile || internalSelectedFile;

  // Cargar archivos cuando se abre el panel
  useEffect(() => {
    if (isVisible && marketingFiles.length === 0 && (!files || files.length === 0)) {
      loadFiles();
    }
  }, [isVisible]);

  // Usar archivos de props si están disponibles
  const currentFiles = files && files.length > 0 ? files : marketingFiles;

  // Efecto para cambiar a la pestaña de detalles cuando se selecciona un archivo desde el explorador
  useEffect(() => {
    if (selectedFile && isVisible) {
      setActiveTab('fileDetails');
    }
  }, [selectedFile, isVisible]);

  const loadFiles = async () => {
    setIsLoadingFiles(true);
    try {
      const files = await fileSystemUtils.getMarketingPlaybookFiles();
      const formattedFiles = files.map(filename => ({
        filePath: filename,
        frontmatter: {}
      }));
      setMarketingFiles(formattedFiles);
    } catch (error) {
      console.error('Error loading files:', error);
      // Fallback files
      const fallbackFiles = [
        'AIDA.md',
        'Above the Fold.md', 
        'Acquisition.md',
        'Content Marketing.md',
        'Conversion.md',
        'StoryBrand Framework.md',
        'AARRR Funnel.md'
      ];
      
      const formattedFiles = fallbackFiles.map(filename => ({
        filePath: filename,
        frontmatter: {}
      }));
      setMarketingFiles(formattedFiles);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  // Manejar click en archivo
  const handleFileClick = (file) => {
    const fileName = file.filePath || file;
    if (onFileSelect) {
      onFileSelect(fileName);
    } else {
      setInternalSelectedFile(fileName);
    }
    setActiveTab('fileDetails');
  };

  // Manejar drag & drop en el prompt builder
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!panelRef.current?.contains(e.relatedTarget)) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    try {
      const data = e.dataTransfer.getData('text/plain');
      const dropData = JSON.parse(data);
      
      // Agregar elemento al prompt builder
      const newElement = {
        id: Date.now(),
        type: dropData.type,
        data: dropData,
        content: generateElementContent(dropData)
      };
      
      setPromptElements(prev => [...prev, newElement]);
    } catch (error) {
      console.error('Error handling dropped item:', error);
    }
  };

  const generateElementContent = (dropData) => {
    switch (dropData.type) {
      case 'file':
        return `[📄 ${dropData.name}]`;
      case 'parsed_node':
        return `[🔗 ${dropData.node.type}: ${dropData.node.content?.substring(0, 30) || 'sin contenido'}...]`;
      case 'frontmatter_field':
        return `[📋 ${dropData.key}: ${dropData.value}]`;
      case 'reference':
        return `[🔖 ${dropData.reference}]`;
      case 'template':
        return `[📋 Template: ${dropData.name}]`;
      case 'variable':
        return `[🔧 ${dropData.name}: ${dropData.value}]`;
      case 'quick_action':
        return `[⚡ ${dropData.name}]`;
      case 'file_summary':
        return `[📋 ${dropData.name}]`;
      case 'key_points':
        return `[🎯 ${dropData.name}]`;
      default:
        return `[❓ Elemento desconocido]`;
    }
  };

  const removePromptElement = (elementId) => {
    setPromptElements(prev => prev.filter(el => el.id !== elementId));
  };

  const movePromptElement = (fromIndex, toIndex) => {
    setPromptElements(prev => {
      const newElements = [...prev];
      const [movedElement] = newElements.splice(fromIndex, 1);
      newElements.splice(toIndex, 0, movedElement);
      return newElements;
    });
  };

  const renderFileDetails = () => {
    if (!currentSelectedFile) {
      return (
        <div className="file-details-empty">
          <div className="empty-icon">📄</div>
          <div className="empty-text">
            Selecciona un archivo para ver sus detalles
          </div>
        </div>
      );
    }

    return (
      <div className="file-details-container">
        <div className="file-details-header">
          <h3>📄 {currentSelectedFile.replace('.md', '')}</h3>
          <button
            className="add-file-btn"
            onClick={() => {
              const fileData = {
                type: 'file',
                name: currentSelectedFile.replace('.md', ''),
                path: `marketingPlaybook/${currentSelectedFile}`,
                filePath: currentSelectedFile
              };
              
              const newElement = {
                id: Date.now(),
                type: fileData.type,
                data: fileData,
                content: `[📄 ${fileData.name}]`
              };
              
              setPromptElements(prev => [...prev, newElement]);
            }}
            title="Agregar archivo al prompt"
          >
            ➕ Agregar al Prompt
          </button>
        </div>
        
        <div className="file-details-content">
          {/* FilePreview integrado */}
          <div className="file-preview-section">
            <FilePreview
              fileName={currentSelectedFile.replace('.md', '')}
              filePath={`marketingPlaybook/${currentSelectedFile}`}
              isVisible={true}
              position={{ x: 0, y: 0 }}
              onNodeDrag={(nodeData) => {
                // Agregar automáticamente el nodo arrastrado al prompt
                const newElement = {
                  id: Date.now(),
                  type: nodeData.type,
                  data: nodeData,
                  content: generateElementContent(nodeData)
                };
                setPromptElements(prev => [...prev, newElement]);
              }}
            />
          </div>
          
          <div className="file-info">
            <div className="info-item">
              <span className="info-label">📁 Ruta:</span>
              <span className="info-value">marketingPlaybook/{currentSelectedFile}</span>
            </div>
            <div className="info-item">
              <span className="info-label">📝 Tipo:</span>
              <span className="info-value">Documento Markdown</span>
            </div>
            <div className="info-item">
              <span className="info-label">🏷️ Categoría:</span>
              <span className="info-value">Marketing Playbook</span>
            </div>
          </div>
          
          <div className="file-actions">
            <h4>🔧 Acciones Disponibles</h4>
            <div className="action-buttons">
              <button 
                className="action-button"
                onClick={() => {
                  const fileData = {
                    type: 'file',
                    name: currentSelectedFile.replace('.md', ''),
                    path: `marketingPlaybook/${currentSelectedFile}`,
                    filePath: currentSelectedFile
                  };
                  
                  const newElement = {
                    id: Date.now(),
                    type: fileData.type,
                    data: fileData,
                    content: `[📄 ${fileData.name}]`
                  };
                  
                  setPromptElements(prev => [...prev, newElement]);
                }}
              >
                📄 Agregar Archivo Completo
              </button>
              
              <button 
                className="action-button"
                onClick={() => {
                  // Simular agregar resumen del archivo
                  const summaryData = {
                    type: 'file_summary',
                    name: `Resumen de ${currentSelectedFile.replace('.md', '')}`,
                    filePath: currentSelectedFile
                  };
                  
                  const newElement = {
                    id: Date.now(),
                    type: summaryData.type,
                    data: summaryData,
                    content: `[📋 Resumen: ${summaryData.name}]`
                  };
                  
                  setPromptElements(prev => [...prev, newElement]);
                }}
              >
                📋 Agregar Resumen
              </button>
              
              <button 
                className="action-button"
                onClick={() => {
                  // Simular agregar puntos clave
                  const keyPointsData = {
                    type: 'key_points',
                    name: `Puntos clave de ${currentSelectedFile.replace('.md', '')}`,
                    filePath: currentSelectedFile
                  };
                  
                  const newElement = {
                    id: Date.now(),
                    type: keyPointsData.type,
                    data: keyPointsData,
                    content: `[🎯 Puntos clave: ${keyPointsData.name}]`
                  };
                  
                  setPromptElements(prev => [...prev, newElement]);
                }}
              >
                🎯 Agregar Puntos Clave
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderFileList = () => {
    return (
      <div className="file-list-container">
        <div className="file-list-header">
          <h3>📁 Archivos de Marketing</h3>
          <span className="file-count">({currentFiles.length})</span>
        </div>
        
        {isLoadingFiles ? (
          <div className="loading-indicator">
            <span>Cargando archivos...</span>
          </div>
        ) : (
          <div className="file-list">
            {currentFiles.map((file) => (
              <div
                key={file.filePath}
                className={`file-item ${currentSelectedFile === file.filePath ? 'selected' : ''}`}
                onClick={() => handleFileClick(file)}
                title={file.filePath.replace('.md', '')}
                draggable={true}
                onDragStart={(e) => {
                  const fileData = {
                    type: 'file',
                    name: file.filePath.replace('.md', ''),
                    path: `marketingPlaybook/${file.filePath}`,
                    filePath: file.filePath
                  };
                  e.dataTransfer.setData('text/plain', JSON.stringify(fileData));
                  e.dataTransfer.effectAllowed = 'copy';
                }}
              >
                <span className="file-icon">📄</span>
                <span className="file-name">{file.filePath.replace('.md', '')}</span>
                {file.frontmatter && Object.keys(file.frontmatter).length > 0 && (
                  <div className="file-metadata">
                    {Object.entries(file.frontmatter).slice(0, 2).map(([key, value]) => (
                      <span key={key} className="metadata-tag">
                        {key}: {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };
  if (!isVisible) return null;

  return (
    <>
      <div 
        className={`prompting-tools-panel ${isDragOver ? 'drag-over' : ''}`}
        ref={panelRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="panel-header">
          <h2>🛠️ Prompting Tools</h2>
          <button 
            className="close-btn"
            onClick={onToggle}
            title="Cerrar panel"
          >
            ×
          </button>
        </div>

        <div className="panel-content">
          <div className="main-layout">
            {/* Panel izquierdo - Navegación y contenido */}
            <div className="left-panel">
              <div className="panel-tabs">
                <button 
                  className={`tab ${activeTab === 'files' ? 'active' : ''}`}
                  onClick={() => setActiveTab('files')}
                >
                  📁 Archivos
                </button>
                <button 
                  className={`tab ${activeTab === 'fileDetails' ? 'active' : ''}`}
                  onClick={() => setActiveTab('fileDetails')}
                  disabled={!currentSelectedFile}
                >
                  � Detalles
                </button>
                <button 
                  className={`tab ${activeTab === 'toolbox' ? 'active' : ''}`}
                  onClick={() => setActiveTab('toolbox')}
                >
                  🧰 Herramientas
                </button>
              </div>

              <div className="tab-content">
                {activeTab === 'files' && renderFileList()}
                
                {activeTab === 'fileDetails' && renderFileDetails()}

                {activeTab === 'toolbox' && (
                  <ToolboxPanel 
                    onAddElement={(element) => {
                      setPromptElements(prev => [...prev, {
                        id: Date.now(),
                        type: element.type,
                        data: element.data,
                        content: element.content
                      }]);
                    }} 
                  />
                )}
              </div>
            </div>

            {/* Panel derecho - Prompt Builder */}
            <div className="right-panel">
              <PromptBuilder
                elements={promptElements}
                onRemoveElement={removePromptElement}
                onMoveElement={movePromptElement}
                isDragOver={isDragOver}
                onSendToChatbot={onSendToChatbot}
              />
            </div>
          </div>
        </div>

        {isDragOver && (
          <div className="drop-overlay">
            <div className="drop-content">
              <div className="drop-icon">🎯</div>
              <div className="drop-text">Suelta aquí para agregar al prompt</div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default PromptingToolsPanel;
