import React from 'react';
import type { PlaybookItem } from '../../lib/playbookAnalyzer';

interface PlaybookItemDetailProps {
  item: PlaybookItem;
  onClose: () => void;
}

export const PlaybookItemDetail: React.FC<PlaybookItemDetailProps> = ({ 
  item, 
  onClose 
}) => {
  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'framework': 'bg-blue-100 text-blue-800 border-blue-200',
      'prompt': 'bg-green-100 text-green-800 border-green-200',
      'task': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'template': 'bg-purple-100 text-purple-800 border-purple-200',
      'checklist': 'bg-red-100 text-red-800 border-red-200',
      'strategy': 'bg-indigo-100 text-indigo-800 border-indigo-200',
      'workbook': 'bg-orange-100 text-orange-800 border-orange-200',
      'resource': 'bg-gray-100 text-gray-800 border-gray-200',
      'marketing mega-prompt': 'bg-pink-100 text-pink-800 border-pink-200'
    };
    return colors[type] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getComplexityIcon = (complexity: string) => {
    switch (complexity) {
      case 'Easy': return '🟢';
      case 'Medium': return '🟡';
      case 'Hard': return '🔴';
      default: return '⚪';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-hidden w-full">
        {/* Header */}
        <div className="bg-gray-50 px-6 py-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-gray-900">{item.title}</h2>
            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getTypeColor(item.type)}`}>
              {item.type}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {/* Metadata Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-800 mb-2">📁 Información</h3>
              <p><strong>Archivo:</strong> {item.filename}</p>
              <p><strong>ID:</strong> {item.id}</p>
              {item.contentType && <p><strong>Tipo de contenido:</strong> {item.contentType}</p>}
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-800 mb-2">👤 Autor & Contexto</h3>
              {item.author && <p><strong>Autor:</strong> {item.author}</p>}
              {item.complexity && (
                <p><strong>Complejidad:</strong> {getComplexityIcon(item.complexity)} {item.complexity}</p>
              )}
              {item.useCase && <p><strong>Caso de uso:</strong> {item.useCase}</p>}
              {item.productStage && <p><strong>Etapa del producto:</strong> {item.productStage}</p>}
            </div>

            <div className="bg-yellow-50 p-4 rounded-lg">
              <h3 className="font-semibold text-yellow-800 mb-2">🔗 Referencias</h3>
              {item.references && item.references.length > 0 ? (
                <p><strong>Total:</strong> {item.references.length} referencias</p>
              ) : (
                <p>Sin referencias</p>
              )}
            </div>
          </div>

          {/* Short Description */}
          {item.shortDescription && (
            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <h3 className="font-semibold text-gray-800 mb-2">📝 Descripción corta</h3>
              <p className="text-gray-700 italic">{item.shortDescription}</p>
            </div>
          )}

          {/* Main Content */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">📄 Contenido principal</h3>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="prose prose-sm max-w-none">
                {item.content ? (
                  <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                    {item.content}
                  </div>
                ) : (
                  <p className="text-gray-500 italic">Sin contenido disponible</p>
                )}
              </div>
            </div>
          </div>

          {/* References List */}
          {item.references && item.references.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-3">🔗 Referencias encontradas</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex flex-wrap gap-2">
                  {item.references.map((ref, index) => (
                    <span 
                      key={index}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                    >
                      [[{ref}]]
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Metadata Detail */}
          {item.metadata && Object.keys(item.metadata).length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">⚙️ Metadatos completos</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <pre className="text-sm text-gray-700 overflow-x-auto">
                  {JSON.stringify(item.metadata, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlaybookItemDetail;
