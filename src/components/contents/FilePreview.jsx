import React, { useState, useEffect } from 'react';
import { MarkdownParser } from '../md_analizer/MarkdownParser.ts';
import './FilePreview.css';

const FilePreview = ({ fileName, filePath, isVisible, position, onNodeDrag, onMouseEnter, onMouseLeave }) => {
  const [parsedData, setParsedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isVisible && fileName && !parsedData) {
      loadAndParseFile();
    }
  }, [isVisible, fileName, filePath]);

  const loadAndParseFile = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/${filePath}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const content = await response.text();
      
      const parser = new MarkdownParser(content);
      const parsed = parser.parse();
      setParsedData(parsed);
    } catch (err) {
      console.error('Error parsing file:', err);
      setError('Error al cargar el archivo');
    } finally {
      setLoading(false);
    }
  };

  const handleNodeDragStart = (e, node, path = []) => {
    const nodeData = {
      type: 'parsed_node',
      fileName: fileName,
      node: node,
      path: path,
      children: node.children || []
    };
    
    e.dataTransfer.setData('text/plain', JSON.stringify(nodeData));
    e.dataTransfer.effectAllowed = 'copy';
    e.stopPropagation();
    
    // Callback para el componente padre
    if (onNodeDrag) {
      onNodeDrag(nodeData);
    }
  };

  const renderNode = (node, path = [], level = 0) => {
    const nodeId = `${path.join('-')}-${level}`;
    const hasContent = node.content && node.content.trim() !== '';
    const hasChildren = node.children && node.children.length > 0;
    
    return (
      <div 
        key={nodeId} 
        className={`preview-node level-${level} ${node.type}`}
        style={{ marginLeft: `${level * 12}px` }}
      >
        <div 
          className="node-header"
          draggable={hasContent || hasChildren}
          onDragStart={(e) => handleNodeDragStart(e, node, path)}
          title={`Arrastrar ${node.type}: ${node.content || 'Nodo con hijos'}`}
        >
          <span className="node-type">{node.type}</span>
          {node.level && <span className="node-level">L{node.level}</span>}
          {hasContent && (
            <span className="node-content" title={node.content}>
              {node.content.length > 50 ? `${node.content.substring(0, 50)}...` : node.content}
            </span>
          )}
          {node.references && node.references.length > 0 && (
            <span className="node-refs" title={`Referencias: ${node.references.join(', ')}`}>
              🔗{node.references.length}
            </span>
          )}
          {node.metadata && (
            <span className="node-metadata" title={JSON.stringify(node.metadata)}>
              ⚙️
            </span>
          )}
          {hasChildren && (
            <span className="node-children-count">
              👥{node.children.length}
            </span>
          )}
        </div>
        
        {hasChildren && (
          <div className="node-children">
            {node.children.map((child, index) => 
              renderNode(child, [...path, index], level + 1)
            )}
          </div>
        )}
      </div>
    );
  };

  const renderFrontmatter = (frontmatter) => {
    return (
      <div className="frontmatter-section">
        <div className="section-title">📄 Frontmatter</div>
        <div className="frontmatter-content">
          {Object.entries(frontmatter).map(([key, value]) => (
            <div 
              key={key} 
              className="frontmatter-item"
              draggable
              onDragStart={(e) => {
                const frontmatterData = {
                  type: 'frontmatter_field',
                  fileName: fileName,
                  key: key,
                  value: value
                };
                e.dataTransfer.setData('text/plain', JSON.stringify(frontmatterData));
                e.dataTransfer.effectAllowed = 'copy';
              }}
              title={`Arrastrar campo: ${key}`}
            >
              <span className="fm-key">{key}:</span>
              <span className="fm-value">
                {typeof value === 'object' 
                  ? JSON.stringify(value, null, 2) 
                  : String(value)
                }
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderReferences = (references) => {
    return (
      <div className="references-section">
        <div className="section-title">🔗 Referencias ({references.length})</div>
        <div className="references-content">
          {references.map((ref, index) => (
            <div 
              key={index} 
              className="reference-item"
              draggable
              onDragStart={(e) => {
                const refData = {
                  type: 'reference',
                  fileName: fileName,
                  reference: ref
                };
                e.dataTransfer.setData('text/plain', JSON.stringify(refData));
                e.dataTransfer.effectAllowed = 'copy';
              }}
              title={`Arrastrar referencia: ${ref}`}
            >
              [[{ref}]]
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (!isVisible) return null;

  return (
    <div 
      className="file-preview-tooltip"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="preview-header">
        <span className="preview-title">📝 {fileName}</span>
        <div className="preview-subtitle">
          Arrastrar elementos al chat para contexto
        </div>
      </div>
      
      <div className="preview-content">
        {loading && (
          <div className="preview-loading">
            <span>⏳ Parseando archivo...</span>
          </div>
        )}
        
        {error && (
          <div className="preview-error">
            <span>❌ {error}</span>
          </div>
        )}
        
        {parsedData && (
          <div className="parsed-data">
            {/* Frontmatter */}
            {Object.keys(parsedData.frontmatter).length > 0 && 
              renderFrontmatter(parsedData.frontmatter)
            }
            
            {/* Referencias */}
            {parsedData.references.length > 0 && 
              renderReferences(parsedData.references)
            }
            
            {/* Contenido */}
            <div className="content-section">
              <div className="section-title">📋 Contenido ({parsedData.content.length})</div>
              <div className="content-nodes">
                {parsedData.content.map((node, index) => 
                  renderNode(node, [index], 0)
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FilePreview;
