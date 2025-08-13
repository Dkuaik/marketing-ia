import React from 'react';

const FileList = ({ 
  groupedFiles, 
  currentGroupBy,
  onFileClick,
  onFileHover,
  getFileIcon,
  selectedFile 
}) => {
  const renderFile = (file) => {
    const fileName = file.filePath.replace('.md', '');
    const isSelected = selectedFile === file.filePath;
    
    return (
      <div
        key={file.filePath}
        className={`file-item ${isSelected ? 'selected' : ''}`}
        onClick={() => onFileClick(file)}
        onMouseEnter={(e) => onFileHover(file, e)}
        title={fileName}
      >
        <span className="file-icon">{getFileIcon(file.filePath)}</span>
        <span className="file-name">{fileName}</span>
        <div className="file-metadata">
          {Object.entries(file.frontmatter).slice(0, 2).map(([key, value]) => {
            const displayValue = typeof value === 'object' && value.value 
              ? value.value 
              : String(value);
            
            return (
              <span key={key} className="metadata-tag">
                {key}: {displayValue}
              </span>
            );
          })}
        </div>
      </div>
    );
  };

  const renderGroup = (groupName, files) => {
    return (
      <div key={groupName} className="file-group">
        <div className="group-header">
          <h4>{groupName}</h4>
          <span className="group-count">({files.length})</span>
        </div>
        <div className="group-files">
          {files.map(renderFile)}
        </div>
      </div>
    );
  };

  if (!groupedFiles) {
    return <div className="file-list-empty">No hay archivos para mostrar</div>;
  }

  // Si no hay agrupación, mostrar lista simple
  if (groupedFiles.ungrouped) {
    return (
      <div className="file-list">
        {groupedFiles.ungrouped.map(renderFile)}
      </div>
    );
  }

  // Mostrar archivos agrupados
  return (
    <div className="file-list grouped">
      {Object.entries(groupedFiles)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([groupName, files]) => renderGroup(groupName, files))
      }
    </div>
  );
};

export default FileList;
