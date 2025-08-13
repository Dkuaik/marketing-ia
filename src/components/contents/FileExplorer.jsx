import React, { useState, useEffect } from 'react';
import FilePreview from './FilePreview.jsx';
import './FileExplorer.css';
import { fileAnalyzer } from '../file_exporer_utiities/FileAnalyzer.js';
import { FileSearchFilter } from '../file_exporer_utiities/FileSearchFilter.js';
import { fileSystemUtils } from '../file_exporer_utiities/FileSystemUtils.js';
import SearchBar from '../file_exporer_utiities/SearchBar.jsx';
import FilterPanel from '../file_exporer_utiities/FilterPanel.jsx';
import GroupControls from '../file_exporer_utiities/GroupControls.jsx';
import FileList from '../file_exporer_utiities/FileList.jsx';
import FeatureInfo from '../file_exporer_utiities/FeatureInfo.jsx';
import '../file_exporer_utiities/FileExplorerUtilities.css';

const FileExplorer = ({ isCollapsed, onToggle, onFileClick }) => {
  const [expandedFolders, setExpandedFolders] = useState(new Set(['marketingPlaybook']));
  const [fileStructure, setFileStructure] = useState(null);
  const [marketingStats, setMarketingStats] = useState(null);
  const [marketingPlaybookFiles, setMarketingPlaybookFiles] = useState([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(true);
  const [previewFile, setPreviewFile] = useState(null);
  const [hoverTimeout, setHoverTimeout] = useState(null);

  // Nuevo estado para análisis y filtrado
  const [analyzedFiles, setAnalyzedFiles] = useState([]);
  const [availableProperties, setAvailableProperties] = useState([]);
  const [propertyValues, setPropertyValues] = useState({});
  const [searchFilter] = useState(new FileSearchFilter());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilters, setSelectedFilters] = useState(new Map());
  const [groupBy, setGroupBy] = useState(null);
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [filteredFiles, setFilteredFiles] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [showFeatureInfo, setShowFeatureInfo] = useState(false);
  
  // Estados para controlar qué secciones están colapsadas
  const [showStats, setShowStats] = useState(false);
  const [showAdvancedExplorer, setShowAdvancedExplorer] = useState(false);
  const [showFileTree, setShowFileTree] = useState(true);

  // Función para determinar el icono del archivo basado en su extensión
  const getFileIcon = (filename) => {
    if (filename.endsWith('.md')) return '📝';
    if (filename.endsWith('.js') || filename.endsWith('.jsx')) return '⚛️';
    if (filename.endsWith('.ts') || filename.endsWith('.tsx')) return '🔷';
    if (filename.endsWith('.css')) return '🎨';
    if (filename.endsWith('.json')) return '📦';
    if (filename.endsWith('.svg')) return '🖼️';
    if (filename.endsWith('.astro')) return '🚀';
    if (filename.endsWith('.mjs')) return '⚙️';
    if (filename.includes('README')) return '📝';
    if (filename.startsWith('📁')) return '📁';
    return '📄';
  };

  // Función para crear ID único para cada archivo
  const createFileId = (name, prefix = '') => {
    return `${prefix}${name.toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]/g, '')
      .replace(/--+/g, '-')
      .replace(/^-|-$/g, '')}`;
  };

  // Función para cargar los archivos dinámicamente
  const loadMarketingPlaybookFiles = async () => {
    setIsLoadingFiles(true);
    try {
      const files = await fileSystemUtils.getMarketingPlaybookFiles();
      setMarketingPlaybookFiles(files);
      
      // Generar estadísticas
      const stats = fileSystemUtils.getFileStatistics(files);
      setMarketingStats(stats);
      
      return files;
    } catch (error) {
      console.error('Error loading marketing playbook files:', error);
      // En caso de error, usar una lista básica
      const fallbackFiles = fileSystemUtils.getFallbackFileList();
      setMarketingPlaybookFiles(fallbackFiles);
      setMarketingStats(fileSystemUtils.getFileStatistics(fallbackFiles));
      return fallbackFiles;
    } finally {
      setIsLoadingFiles(false);
    }
  };

  // Función para generar la estructura de archivos dinámicamente
  const generateFileStructure = (files) => {
    // Generar los archivos de marketingPlaybook dinámicamente
    const marketingPlaybookChildren = files.map((filename) => ({
      type: 'file',
      name: filename,
      id: createFileId(filename, 'marketing-'),
      icon: getFileIcon(filename)
    }));

    // Solo mostrar la carpeta marketingPlaybook
    return {
      type: 'folder',
      name: 'marketingPlaybook',
      id: 'marketingPlaybook',
      children: marketingPlaybookChildren
    };
  };

  useEffect(() => {
    // Cargar archivos al montar el componente
    loadMarketingPlaybookFiles().then((files) => {
      setFileStructure(generateFileStructure(files));
      // Analizar archivos de marketing playbook
      analyzeMarketingFiles(files);
    });
  }, []);

  // Efecto para analizar archivos de marketing
  const analyzeMarketingFiles = async (files = marketingPlaybookFiles) => {
    if (files.length === 0) return;
    
    setIsAnalyzing(true);
    try {
      const results = await fileAnalyzer.analyzeAllFiles(files);
      setAnalyzedFiles(results);
      setAvailableProperties(fileAnalyzer.getAvailableProperties());
      setPropertyValues(fileAnalyzer.getAllPropertyValues());
    } catch (error) {
      console.error('Error analyzing files:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Efecto para aplicar filtros cuando cambien
  useEffect(() => {
    if (analyzedFiles.length === 0) return;

    searchFilter.setSearchTerm(searchTerm);
    selectedFilters.forEach((values, property) => {
      searchFilter.setFilter(property, values);
    });
    searchFilter.setGroupBy(groupBy);
    searchFilter.setSorting(sortBy, sortOrder);

    const filtered = searchFilter.filterFiles(analyzedFiles);
    setFilteredFiles(filtered);
  }, [analyzedFiles, searchTerm, selectedFilters, groupBy, sortBy, sortOrder]);

  // Cleanup effect para limpiar timeouts
  useEffect(() => {
    return () => {
      if (hoverTimeout) {
        clearTimeout(hoverTimeout);
      }
    };
  }, [hoverTimeout]);

  // Funciones para el buscador, filtrador y agrupador
  const handleSearchChange = (term) => {
    setSearchTerm(term);
  };

  const handleFilterChange = (property, values) => {
    const newFilters = new Map(selectedFilters);
    if (values && values.length > 0) {
      newFilters.set(property, values);
    } else {
      newFilters.delete(property);
    }
    setSelectedFilters(newFilters);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedFilters(new Map());
    setGroupBy(null);
  };

  const handleRefreshFiles = async () => {
    const files = await fileSystemUtils.refreshFileList();
    setMarketingPlaybookFiles(files);
    setFileStructure(generateFileStructure(files));
    const stats = fileSystemUtils.getFileStatistics(files);
    setMarketingStats(stats);
    await analyzeMarketingFiles(files);
  };

  const handleGroupByChange = (property) => {
    setGroupBy(property);
  };

  const handleSortChange = (property, order) => {
    setSortBy(property);
    setSortOrder(order);
  };

  const handleFileClick = (file) => {
    setSelectedFile(file.filePath);
    // Llamar a la función prop si existe
    if (onFileClick) {
      onFileClick(file.filePath);
    }
    // Aquí puedes agregar lógica para abrir el archivo o mostrar más detalles
    console.log('File selected:', file);
  };

  const handleFileHoverFromList = (file, event) => {
    // Reutilizar la lógica existente de preview
    const mockItem = {
      type: 'file',
      name: file.filePath,
      id: file.filePath.replace('.md', '').toLowerCase()
    };
    handleFileHover(mockItem, event);
  };

  const getTotalFilteredFiles = () => {
    if (filteredFiles.ungrouped) {
      return filteredFiles.ungrouped.length;
    }
    return Object.values(filteredFiles).reduce((total, group) => total + group.length, 0);
  };


  const toggleFolder = (folderId) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  // Funciones para manejar el preview
  const handleFileHover = (item, event) => {
    if (item.type !== 'file' || !item.name.endsWith('.md')) return;
    
    // Limpiar timeout anterior
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
    }
    
    // Crear nuevo timeout para mostrar preview
    const timeout = setTimeout(() => {
      setPreviewFile({
        name: item.name,
        path: `marketingPlaybook/${item.name}`,
        id: item.id
      });
    }, 500); // Esperar 500ms antes de mostrar
    
    setHoverTimeout(timeout);
  };

  const handleFileLeave = (event) => {
    // Limpiar timeout si existe
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      setHoverTimeout(null);
    }
    
    // Solo ocultar si no estamos moviéndonos hacia el preview
    const hideTimeout = setTimeout(() => {
      setPreviewFile(null);
    }, 300); // Aumentado el delay para dar tiempo al usuario
    
    // Guardar el timeout para poder cancelarlo si es necesario
    setHoverTimeout(hideTimeout);
  };

  const handlePreviewMouseEnter = () => {
    // Cancelar el timeout de ocultación si existe
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      setHoverTimeout(null);
    }
  };

  const handlePreviewMouseLeave = () => {
    // Ocultar inmediatamente cuando se sale del preview
    setPreviewFile(null);
  };

  const handleNodeDrag = (nodeData) => {
    console.log('Dragging node:', nodeData);
    // Aquí puedes agregar lógica adicional si necesitas
  };

  const renderFileTree = (item, level = 0) => {
    const isExpanded = expandedFolders.has(item.id);
    
    return (
      <div key={item.id} className="file-item">
        <div 
          className={`file-row ${item.type}`}
          style={{ paddingLeft: `${level * 16 + 8}px` }}
          onClick={() => item.type === 'folder' && toggleFolder(item.id)}
          draggable={item.type === 'file'}
          onDragStart={(e) => {
            if (item.type === 'file') {
              e.dataTransfer.setData('text/plain', JSON.stringify({
                type: 'file',
                name: item.name,
                path: `marketingPlaybook/${item.name}`,
                id: item.id
              }));
              e.dataTransfer.effectAllowed = 'copy';
            }
          }}
          onMouseEnter={(e) => handleFileHover(item, e)}
          onMouseLeave={handleFileLeave}
        >
          {item.type === 'folder' && (
            <span className={`folder-arrow ${isExpanded ? 'expanded' : ''}`}>
              ▶
            </span>
          )}
          {item.type === 'file' && (
            <span className="file-icon">{item.icon}</span>
          )}
          <span className="file-name">{item.name}</span>
          {item.type === 'file' && item.name.endsWith('.md') && (
            <span className="preview-indicator" title="Hover para preview">👁️</span>
          )}
        </div>
        
        {item.type === 'folder' && isExpanded && item.children && (
          <div className="folder-contents">
            {item.children.map(child => renderFileTree(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <div className={`file-explorer ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="explorer-header">
          <div className="header-content">
            {!isCollapsed && <span className="explorer-title">EXPLORER</span>}
            <button className="toggle-btn" onClick={onToggle}>
              {isCollapsed ? '▶' : '◀'}
            </button>
          </div>
        </div>
        
        {!isCollapsed && (
          <div className="file-tree">
            <div className="project-section">
              <div className="section-header">
                <span className="section-title">MARKETING_AUTOMATION</span>
              </div>
              
              {/* Panel de estadísticas colapsable */}
              <div className="collapsible-section">
                <button 
                  className="section-toggle"
                  onClick={() => setShowStats(!showStats)}
                >
                  <span className="toggle-icon">{showStats ? '▼' : '▶'}</span>
                  <span>📊 Estadísticas</span>
                  {isLoadingFiles ? (
                    <span className="section-count">(Cargando...)</span>
                  ) : marketingStats ? (
                    <span className="section-count">({marketingStats.totalFiles} archivos)</span>
                  ) : null}
                  <button 
                    className="refresh-btn-minimal"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRefreshFiles();
                    }}
                    title="Actualizar archivos"
                    disabled={isLoadingFiles}
                  >
                    🔄
                  </button>
                </button>
                {showStats && marketingStats && !isLoadingFiles && (
                  <div className="stats-panel collapsed-content">
                    <div className="stats-content-minimal">
                      <div className="stat-row">
                        <span>🎯 Frameworks: {marketingStats.categories.frameworks}</span>
                        <span>📈 Strategies: {marketingStats.categories.strategies}</span>
                      </div>
                      <div className="stat-row">
                        <span>📋 Templates: {marketingStats.categories.templates}</span>
                        <span>🔍 Analysis: {marketingStats.categories.analysis}</span>
                      </div>
                    </div>
                  </div>
                )}
                {showStats && isLoadingFiles && (
                  <div className="stats-panel collapsed-content">
                    <div className="loading-indicator">
                      <span>Cargando archivos...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Explorador avanzado colapsable */}
              <div className="collapsible-section">
                <button 
                  className="section-toggle"
                  onClick={() => setShowAdvancedExplorer(!showAdvancedExplorer)}
                >
                  <span className="toggle-icon">{showAdvancedExplorer ? '▼' : '▶'}</span>
                  <span>🔍 Explorador Avanzado</span>
                  {isLoadingFiles ? (
                    <span className="section-count">(Cargando...)</span>
                  ) : analyzedFiles.length > 0 ? (
                    <span className="section-count">({analyzedFiles.length} analizados)</span>
                  ) : null}
                </button>
                {showAdvancedExplorer && (
                  <div className="advanced-file-manager collapsed-content">
                    <div className="manager-header-minimal">
                      <div className="header-actions">
                        {(isAnalyzing || isLoadingFiles) && (
                          <div className="analyzing-indicator">
                            <span>{isLoadingFiles ? 'Cargando archivos...' : 'Analizando...'}</span>
                          </div>
                        )}
                        <button 
                          className="help-btn-minimal"
                          onClick={() => setShowFeatureInfo(true)}
                          title="Ver características"
                        >
                          ❓
                        </button>
                      </div>
                    </div>

                    {!isLoadingFiles && analyzedFiles.length > 0 && (
                      <>
                        <SearchBar 
                          searchTerm={searchTerm}
                          onSearchChange={handleSearchChange}
                          placeholder="Buscar archivos..."
                          className="search-minimal"
                        />

                        <FilterPanel 
                          availableProperties={availableProperties}
                          propertyValues={propertyValues}
                          selectedFilters={selectedFilters}
                          onFilterChange={handleFilterChange}
                          onClearFilters={handleClearFilters}
                          isVisible={showFilters}
                          onToggleVisibility={() => setShowFilters(!showFilters)}
                        />

                        <GroupControls 
                          availableProperties={availableProperties}
                          currentGroupBy={groupBy}
                          onGroupByChange={handleGroupByChange}
                          sortBy={sortBy}
                          sortOrder={sortOrder}
                          onSortChange={handleSortChange}
                          totalFiles={analyzedFiles.length}
                          filteredFiles={getTotalFilteredFiles()}
                        />

                        <FileList 
                          groupedFiles={filteredFiles}
                          currentGroupBy={groupBy}
                          onFileClick={handleFileClick}
                          onFileHover={handleFileHoverFromList}
                          getFileIcon={getFileIcon}
                          selectedFile={selectedFile}
                        />
                      </>
                    )}
                    
                    {isLoadingFiles && (
                      <div className="loading-indicator">
                        <span>Cargando y analizando archivos...</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              {/* Árbol de archivos colapsable */}
              <div className="collapsible-section">
                <button 
                  className="section-toggle"
                  onClick={() => setShowFileTree(!showFileTree)}
                >
                  <span className="toggle-icon">{showFileTree ? '▼' : '▶'}</span>
                  <span>📁 Estructura de Archivos</span>
                  {isLoadingFiles && <span className="section-count">(Cargando...)</span>}
                </button>
                {showFileTree && (
                  <div className="file-list collapsed-content">
                    {isLoadingFiles ? (
                      <div className="loading-indicator">
                        <span>Cargando estructura de archivos...</span>
                      </div>
                    ) : fileStructure ? (
                      <div className="file-tree-container">
                        {/* Mostrar el botón de la carpeta marketingPlaybook */}
                        <div className="folder-header">
                          <div 
                            className="file-row folder"
                            onClick={() => toggleFolder(fileStructure.id)}
                          >
                            <span className={`folder-arrow ${expandedFolders.has(fileStructure.id) ? 'expanded' : ''}`}>
                              ▶
                            </span>
                            <span className="file-icon">📁</span>
                            <span className="file-name text-white">{fileStructure.name}</span>
                          </div>
                        </div>
                        
                        {/* Mostrar los archivos si la carpeta está expandida */}
                        {expandedFolders.has(fileStructure.id) && fileStructure.children && (
                          <div className="folder-contents">
                            {fileStructure.children.map(child => (
                              <div key={child.id} className="file-item">
                                <div 
                                  className="file-row file"
                                  style={{ paddingLeft: '24px' }}
                                  draggable={true}
                                  onDragStart={(e) => {
                                    e.dataTransfer.setData('text/plain', JSON.stringify({
                                      type: 'file',
                                      name: child.name,
                                      path: `marketingPlaybook/${child.name}`,
                                      id: child.id
                                    }));
                                    e.dataTransfer.effectAllowed = 'copy';
                                  }}
                                  onMouseEnter={(e) => handleFileHover(child, e)}
                                  onMouseLeave={handleFileLeave}
                                >
                                  <span className="file-icon">{child.icon}</span>
                                  <span className="file-name">{child.name}</span>
                                  {child.name.endsWith('.md') && (
                                    <span className="preview-indicator" title="Hover para preview">👁️</span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="loading-indicator">
                        <span>No se pudieron cargar los archivos</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default FileExplorer;
