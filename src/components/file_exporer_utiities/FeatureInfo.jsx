import React from 'react';

const FeatureInfo = ({ isVisible, onClose }) => {
  if (!isVisible) return null;

  return (
    <div className="feature-info-overlay">
      <div className="feature-info-panel">
        <div className="feature-info-header">
          <h3>🚀 Nuevas Características del Explorador</h3>
          <button onClick={onClose} className="close-btn">×</button>
        </div>
        
        <div className="feature-info-content">
          <div className="feature-section">
            <h4>🔍 Buscador Avanzado</h4>
            <ul>
              <li>Busca por nombre de archivo</li>
              <li>Busca en el contenido de los archivos</li>
              <li>Busca en las propiedades (frontmatter)</li>
            </ul>
          </div>

          <div className="feature-section">
            <h4>🎯 Filtros Inteligentes</h4>
            <ul>
              <li>Filtra por <code>content-type</code> (Framework, Mega-Prompt, etc.)</li>
              <li>Filtra por <code>complexity</code> (Easy, Medium, Hard)</li>
              <li>Filtra por <code>use-case</code> (Operations, Funnel, etc.)</li>
              <li>Filtra por <code>product-stage</code> (First users, Growth, etc.)</li>
              <li>Y muchas más propiedades extraídas automáticamente</li>
            </ul>
          </div>

          <div className="feature-section">
            <h4>📊 Agrupación Dinámica</h4>
            <ul>
              <li>Agrupa archivos por cualquier propiedad</li>
              <li>Vista organizada por categorías</li>
              <li>Contadores automáticos por grupo</li>
            </ul>
          </div>

          <div className="feature-section">
            <h4>⚡ Análisis Automático</h4>
            <ul>
              <li>Parser de Markdown con soporte para frontmatter</li>
              <li>Detección automática de propiedades</li>
              <li>Extracción de referencias entre archivos</li>
              <li>Cache inteligente para mejor rendimiento</li>
            </ul>
          </div>
        </div>

        <div className="feature-info-footer">
          <p><strong>💡 Tip:</strong> Usa el botón de filtros para explorar todas las propiedades disponibles</p>
        </div>
      </div>
    </div>
  );
};

export default FeatureInfo;
