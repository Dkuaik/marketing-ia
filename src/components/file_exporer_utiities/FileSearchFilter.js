export class FileSearchFilter {
  constructor() {
    this.searchTerm = '';
    this.selectedFilters = new Map();
    this.groupBy = null;
    this.sortBy = 'name';
    this.sortOrder = 'asc';
  }

  setSearchTerm(term) {
    this.searchTerm = term.toLowerCase();
  }

  setFilter(property, values) {
    if (values && values.length > 0) {
      this.selectedFilters.set(property, values);
    } else {
      this.selectedFilters.delete(property);
    }
  }

  setGroupBy(property) {
    this.groupBy = property;
  }

  setSorting(property, order = 'asc') {
    this.sortBy = property;
    this.sortOrder = order;
  }

  filterFiles(analyzedFiles) {
    let filtered = analyzedFiles.filter(file => {
      // Filtro de búsqueda por texto
      if (this.searchTerm) {
        const fileName = file.filePath.toLowerCase();
        const searchInContent = this.searchInFileContent(file);
        
        if (!fileName.includes(this.searchTerm) && !searchInContent) {
          return false;
        }
      }

      // Filtros por propiedades
      for (const [property, selectedValues] of this.selectedFilters) {
        const fileValue = this.getFilePropertyValue(file, property);
        
        if (!fileValue || !selectedValues.includes(fileValue)) {
          return false;
        }
      }

      return true;
    });

    // Ordenar archivos
    filtered = this.sortFiles(filtered);

    // Agrupar si es necesario
    if (this.groupBy) {
      return this.groupFiles(filtered);
    }

    return { ungrouped: filtered };
  }

  searchInFileContent(file) {
    // Buscar en frontmatter
    for (const [key, value] of Object.entries(file.frontmatter)) {
      if (typeof value === 'string' && value.toLowerCase().includes(this.searchTerm)) {
        return true;
      }
      if (typeof value === 'object' && value.value && 
          value.value.toLowerCase().includes(this.searchTerm)) {
        return true;
      }
    }

    // Buscar en contenido
    const searchInNodes = (nodes) => {
      for (const node of nodes) {
        if (node.content && node.content.toLowerCase().includes(this.searchTerm)) {
          return true;
        }
        if (node.children && searchInNodes(node.children)) {
          return true;
        }
      }
      return false;
    };

    return searchInNodes(file.content);
  }

  getFilePropertyValue(file, property) {
    const value = file.frontmatter[property];
    
    if (!value) return null;
    
    if (typeof value === 'object' && value.type === 'reference') {
      return value.value;
    }
    
    return String(value);
  }

  sortFiles(files) {
    return files.sort((a, b) => {
      let aValue, bValue;

      if (this.sortBy === 'name') {
        aValue = a.filePath;
        bValue = b.filePath;
      } else {
        aValue = this.getFilePropertyValue(a, this.sortBy) || '';
        bValue = this.getFilePropertyValue(b, this.sortBy) || '';
      }

      const comparison = aValue.localeCompare(bValue);
      return this.sortOrder === 'asc' ? comparison : -comparison;
    });
  }

  groupFiles(files) {
    const groups = {};
    
    files.forEach(file => {
      const groupValue = this.getFilePropertyValue(file, this.groupBy) || 'Sin categoría';
      
      if (!groups[groupValue]) {
        groups[groupValue] = [];
      }
      
      groups[groupValue].push(file);
    });

    // Ordenar archivos dentro de cada grupo
    Object.keys(groups).forEach(groupKey => {
      groups[groupKey] = this.sortFiles(groups[groupKey]);
    });

    return groups;
  }

  getActiveFiltersCount() {
    return this.selectedFilters.size + (this.searchTerm ? 1 : 0);
  }

  clearAllFilters() {
    this.searchTerm = '';
    this.selectedFilters.clear();
    this.groupBy = null;
  }

  getFilterSummary() {
    const summary = {
      searchTerm: this.searchTerm,
      filters: Object.fromEntries(this.selectedFilters),
      groupBy: this.groupBy,
      sortBy: this.sortBy,
      sortOrder: this.sortOrder
    };
    
    return summary;
  }
}
