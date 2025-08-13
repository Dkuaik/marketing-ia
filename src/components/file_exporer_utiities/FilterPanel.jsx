import React, { useState } from 'react';

const FilterPanel = ({ 
  availableProperties,
  propertyValues,
  selectedFilters,
  onFilterChange,
  onClearFilters,
  isVisible,
  onToggleVisibility
}) => {
  const [expandedProperties, setExpandedProperties] = useState(new Set());

  const toggleProperty = (property) => {
    const newExpanded = new Set(expandedProperties);
    if (newExpanded.has(property)) {
      newExpanded.delete(property);
    } else {
      newExpanded.add(property);
    }
    setExpandedProperties(newExpanded);
  };

  const handleFilterToggle = (property, value) => {
    const currentValues = selectedFilters.get(property) || [];
    let newValues;
    
    if (currentValues.includes(value)) {
      newValues = currentValues.filter(v => v !== value);
    } else {
      newValues = [...currentValues, value];
    }
    
    onFilterChange(property, newValues);
  };

  const getActiveFiltersCount = () => {
    return Array.from(selectedFilters.values()).reduce((count, values) => count + values.length, 0);
  };

  if (!isVisible) {
    return (
      <div className="filter-panel-collapsed">
        <button 
          onClick={onToggleVisibility}
          className="filter-toggle-btn"
          title="Mostrar filtros"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46"/>
          </svg>
          {getActiveFiltersCount() > 0 && (
            <span className="filter-count-badge">{getActiveFiltersCount()}</span>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <h3>Filtros</h3>
        <div className="filter-header-actions">
          {getActiveFiltersCount() > 0 && (
            <button 
              onClick={onClearFilters}
              className="clear-filters-btn"
              title="Limpiar todos los filtros"
            >
              Limpiar ({getActiveFiltersCount()})
            </button>
          )}
          <button 
            onClick={onToggleVisibility}
            className="filter-close-btn"
            title="Ocultar filtros"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="filter-content">
        {availableProperties.map(property => {
          const values = propertyValues[property] || [];
          const isExpanded = expandedProperties.has(property);
          const selectedValues = selectedFilters.get(property) || [];
          
          if (values.length === 0) return null;

          return (
            <div key={property} className="filter-group">
              <button
                className={`filter-group-header ${isExpanded ? 'expanded' : ''}`}
                onClick={() => toggleProperty(property)}
              >
                <span className="filter-property-name">{property}</span>
                {selectedValues.length > 0 && (
                  <span className="selected-count">({selectedValues.length})</span>
                )}
                <svg 
                  className="expand-icon"
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2"
                >
                  <polyline points="6,9 12,15 18,9"/>
                </svg>
              </button>

              {isExpanded && (
                <div className="filter-values">
                  {values.map(value => (
                    <label key={value} className="filter-value-item">
                      <input
                        type="checkbox"
                        checked={selectedValues.includes(value)}
                        onChange={() => handleFilterToggle(property, value)}
                      />
                      <span className="filter-value-label">{value}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FilterPanel;
