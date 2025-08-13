import React from 'react';

const GroupControls = ({
  availableProperties,
  currentGroupBy,
  onGroupByChange,
  sortBy,
  sortOrder,
  onSortChange,
  totalFiles,
  filteredFiles
}) => {
  const sortOptions = [
    { value: 'name', label: 'Nombre' },
    ...availableProperties.map(prop => ({ value: prop, label: prop }))
  ];

  return (
    <div className="group-controls">
      <div className="controls-row">
        <div className="group-control">
          <label htmlFor="groupBy">Agrupar por:</label>
          <select 
            id="groupBy"
            value={currentGroupBy || ''}
            onChange={(e) => onGroupByChange(e.target.value || null)}
          >
            <option value="">Sin agrupar</option>
            {availableProperties.map(property => (
              <option key={property} value={property}>
                {property}
              </option>
            ))}
          </select>
        </div>

        <div className="sort-control">
          <label htmlFor="sortBy">Ordenar por:</label>
          <select 
            id="sortBy"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value, sortOrder)}
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button
            className={`sort-order-btn ${sortOrder}`}
            onClick={() => onSortChange(sortBy, sortOrder === 'asc' ? 'desc' : 'asc')}
            title={`Cambiar a orden ${sortOrder === 'asc' ? 'descendente' : 'ascendente'}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {sortOrder === 'asc' ? (
                <polyline points="7,14 12,9 17,14"/>
              ) : (
                <polyline points="7,10 12,15 17,10"/>
              )}
            </svg>
          </button>
        </div>
      </div>

      <div className="file-count-info">
        Mostrando {filteredFiles} de {totalFiles} archivos
      </div>
    </div>
  );
};

export default GroupControls;
