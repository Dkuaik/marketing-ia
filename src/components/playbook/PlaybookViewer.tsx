import React, { useState, useEffect } from 'react';
import type { PlaybookItem, PlaybookAnalyzerResult } from '../../lib/playbookAnalyzer';

interface PlaybookViewerProps {
  jsonData?: PlaybookItem[];
  onItemSelect?: (item: PlaybookItem) => void;
}

export const PlaybookViewer: React.FC<PlaybookViewerProps> = ({ 
  jsonData = [], 
  onItemSelect 
}) => {
  const [items, setItems] = useState<PlaybookItem[]>(jsonData);
  const [filteredItems, setFilteredItems] = useState<PlaybookItem[]>(jsonData);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedComplexity, setSelectedComplexity] = useState('all');
  const [loading, setLoading] = useState(false);

  // Cargar datos desde JSON si no se proporcionan via props
  useEffect(() => {
    if (jsonData.length === 0) {
      loadPlaybookData();
    }
  }, [jsonData]);

  useEffect(() => {
    filterItems();
  }, [items, searchTerm, selectedType, selectedComplexity]);

  const loadPlaybookData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/marketing-playbook-analyzed.json');
      const data: PlaybookItem[] = await response.json();
      setItems(data);
    } catch (error) {
      console.error('Error loading playbook data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterItems = () => {
    let filtered = items;

    // Filtrar por término de búsqueda
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.shortDescription && item.shortDescription.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filtrar por tipo
    if (selectedType !== 'all') {
      filtered = filtered.filter(item => item.type === selectedType);
    }

    // Filtrar por complejidad
    if (selectedComplexity !== 'all') {
      filtered = filtered.filter(item => item.complexity === selectedComplexity);
    }

    setFilteredItems(filtered);
  };

  const getUniqueValues = (field: keyof PlaybookItem) => {
    const values = items.map(item => item[field]).filter(Boolean);
    return [...new Set(values)] as string[];
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'framework': 'bg-blue-100 text-blue-800',
      'prompt': 'bg-green-100 text-green-800',
      'task': 'bg-yellow-100 text-yellow-800',
      'template': 'bg-purple-100 text-purple-800',
      'checklist': 'bg-red-100 text-red-800',
      'strategy': 'bg-indigo-100 text-indigo-800',
      'workbook': 'bg-orange-100 text-orange-800',
      'resource': 'bg-gray-100 text-gray-800',
      'marketing mega-prompt': 'bg-pink-100 text-pink-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const getComplexityColor = (complexity: string) => {
    const colors: Record<string, string> = {
      'Easy': 'bg-green-100 text-green-800',
      'Medium': 'bg-yellow-100 text-yellow-800',
      'Hard': 'bg-red-100 text-red-800'
    };
    return colors[complexity] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="p-4 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-600">Cargando Marketing Playbook...</p>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-full">
      <h2 className="text-2xl font-bold mb-6">Marketing Playbook Analyzer</h2>
      
      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold text-blue-800">Total Items</h3>
          <p className="text-2xl font-bold text-blue-600">{items.length}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="font-semibold text-green-800">Frameworks</h3>
          <p className="text-2xl font-bold text-green-600">
            {items.filter(item => item.type === 'framework').length}
          </p>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg">
          <h3 className="font-semibold text-yellow-800">Prompts</h3>
          <p className="text-2xl font-bold text-yellow-600">
            {items.filter(item => item.type.includes('prompt')).length}
          </p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <h3 className="font-semibold text-purple-800">Filtered</h3>
          <p className="text-2xl font-bold text-purple-600">{filteredItems.length}</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Buscar
          </label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por título o contenido..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tipo
          </label>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Todos los tipos</option>
            {getUniqueValues('type').map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Complejidad
          </label>
          <select
            value={selectedComplexity}
            onChange={(e) => setSelectedComplexity(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Todas las complejidades</option>
            {getUniqueValues('complexity').map(complexity => (
              <option key={complexity} value={complexity}>{complexity}</option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedType('all');
              setSelectedComplexity('all');
            }}
            className="w-full px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      {/* Lista de items */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => onItemSelect?.(item)}
          >
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-semibold text-gray-900 text-sm leading-tight">
                {item.title}
              </h3>
              <span className={`px-2 py-1 rounded text-xs font-medium ml-2 flex-shrink-0 ${getTypeColor(item.type)}`}>
                {item.type}
              </span>
            </div>

            {item.shortDescription && (
              <p className="text-gray-600 text-xs mb-2 italic">
                {item.shortDescription}
              </p>
            )}

            <p className="text-gray-700 text-xs mb-3 line-clamp-3">
              {item.content.substring(0, 120)}...
            </p>

            <div className="flex flex-wrap gap-1 mb-2">
              {item.author && (
                <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs">
                  👤 {item.author}
                </span>
              )}
              {item.complexity && (
                <span className={`px-2 py-1 rounded text-xs ${getComplexityColor(item.complexity)}`}>
                  📊 {item.complexity}
                </span>
              )}
              {item.useCase && (
                <span className="bg-green-50 text-green-700 px-2 py-1 rounded text-xs">
                  🎯 {item.useCase}
                </span>
              )}
            </div>

            {item.references && item.references.length > 0 && (
              <div className="text-xs text-gray-500">
                🔗 {item.references.length} referencias
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">No se encontraron items que coincidan con los filtros.</p>
        </div>
      )}
    </div>
  );
};

export default PlaybookViewer;
