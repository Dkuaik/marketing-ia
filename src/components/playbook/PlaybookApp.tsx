import React, { useState } from 'react';
import PlaybookViewer from './PlaybookViewer';
import PlaybookItemDetail from './PlaybookItemDetail';
import type { PlaybookItem } from '../../lib/playbookAnalyzer';

export const PlaybookApp: React.FC = () => {
  const [selectedItem, setSelectedItem] = useState<PlaybookItem | null>(null);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white shadow-sm mb-8">
          <div className="px-6 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Marketing Playbook Analyzer
            </h1>
            <p className="text-lg text-gray-600 max-w-3xl">
              Explora y analiza nuestra colección de <strong>342 recursos de marketing</strong> 
              incluyendo frameworks, prompts, templates, estrategias y más. 
              Cada recurso ha sido procesado y categorizado automáticamente para facilitar su búsqueda y uso.
            </p>
          </div>
        </div>

        <PlaybookViewer onItemSelect={setSelectedItem} />

        {selectedItem && (
          <PlaybookItemDetail 
            item={selectedItem} 
            onClose={() => setSelectedItem(null)} 
          />
        )}
      </div>
    </div>
  );
};

export default PlaybookApp;
