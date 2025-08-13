import React, { useState } from 'react';
import './ToolboxPanel.css';

const ToolboxPanel = () => {
  const [activeToolCategory, setActiveToolCategory] = useState('templates');

  // Plantillas de prompts predefinidas
  const promptTemplates = [
    {
      id: 'analyze',
      name: 'Análisis de Contenido',
      icon: '🔍',
      template: 'Analiza el siguiente contenido y proporciona:\n1. Ideas principales\n2. Puntos clave\n3. Recomendaciones\n4. Insights importantes\n\nContenido a analizar:\n[INSERTAR CONTENIDO]',
      description: 'Plantilla para análisis detallado de contenido'
    },
    {
      id: 'summarize',
      name: 'Resumen Ejecutivo',
      icon: '📝',
      template: 'Crea un resumen ejecutivo del siguiente contenido:\n\n**Resumen en 3 puntos:**\n- \n- \n- \n\n**Acciones recomendadas:**\n- \n- \n\nContenido:\n[INSERTAR CONTENIDO]',
      description: 'Genera resúmenes ejecutivos concisos'
    },
    {
      id: 'strategy',
      name: 'Estrategia de Marketing',
      icon: '🎯',
      template: 'Basándote en el siguiente contenido, desarrolla una estrategia de marketing que incluya:\n\n1. **Público objetivo**\n2. **Mensajes clave**\n3. **Canales recomendados**\n4. **Métricas a seguir**\n5. **Cronograma sugerido**\n\nContenido base:\n[INSERTAR CONTENIDO]',
      description: 'Desarrolla estrategias de marketing completas'
    },
    {
      id: 'compare',
      name: 'Comparación y Contraste',
      icon: '⚖️',
      template: 'Compara y contrasta los siguientes elementos:\n\n**Similitudes:**\n- \n- \n\n**Diferencias:**\n- \n- \n\n**Conclusiones:**\n- \n\nElementos a comparar:\n[INSERTAR CONTENIDO]',
      description: 'Compara múltiples elementos o conceptos'
    },
    {
      id: 'actionplan',
      name: 'Plan de Acción',
      icon: '📋',
      template: 'Crea un plan de acción detallado basado en:\n\n**Objetivo:** [DEFINIR OBJETIVO]\n\n**Pasos a seguir:**\n1. \n2. \n3. \n4. \n5. \n\n**Recursos necesarios:**\n- \n- \n\n**Timeline:** [DEFINIR PLAZOS]\n\nContenido base:\n[INSERTAR CONTENIDO]',
      description: 'Genera planes de acción estructurados'
    }
  ];

  // Variables dinámicas disponibles
  const dynamicVariables = [
    {
      id: 'date',
      name: 'Fecha Actual',
      variable: '{fecha_actual}',
      value: new Date().toLocaleDateString('es-ES'),
      icon: '📅'
    },
    {
      id: 'user',
      name: 'Usuario',
      variable: '{usuario}',
      value: 'Usuario del sistema',
      icon: '👤'
    },
    {
      id: 'company',
      name: 'Empresa',
      variable: '{empresa}',
      value: 'Tu empresa',
      icon: '🏢'
    },
    {
      id: 'project',
      name: 'Proyecto Actual',
      variable: '{proyecto}',
      value: 'Marketing Automation',
      icon: '🚀'
    }
  ];

  // Acciones rápidas
  const quickActions = [
    {
      id: 'extract_insights',
      name: 'Extraer Insights',
      icon: '💡',
      action: 'Extrae los insights más importantes y accionables de:',
      description: 'Identifica puntos clave accionables'
    },
    {
      id: 'create_outline',
      name: 'Crear Esquema',
      icon: '📊',
      action: 'Crea un esquema estructurado del siguiente contenido:',
      description: 'Organiza contenido en esquemas claros'
    },
    {
      id: 'generate_questions',
      name: 'Generar Preguntas',
      icon: '❓',
      action: 'Genera 10 preguntas relevantes basadas en este contenido:',
      description: 'Crea preguntas para profundizar'
    },
    {
      id: 'brainstorm_ideas',
      name: 'Lluvia de Ideas',
      icon: '🌟',
      action: 'Realiza una lluvia de ideas relacionadas con:',
      description: 'Genera ideas creativas'
    },
    {
      id: 'identify_gaps',
      name: 'Identificar Gaps',
      icon: '🔍',
      action: 'Identifica qué información falta o qué gaps existen en:',
      description: 'Encuentra oportunidades de mejora'
    }
  ];

  // Manejar arrastre de plantilla
  const handleTemplateDrag = (e, template) => {
    const templateData = {
      type: 'template',
      name: template.name,
      content: template.template,
      id: template.id
    };
    e.dataTransfer.setData('text/plain', JSON.stringify(templateData));
    e.dataTransfer.effectAllowed = 'copy';
  };

  // Manejar arrastre de variable
  const handleVariableDrag = (e, variable) => {
    const variableData = {
      type: 'variable',
      name: variable.name,
      content: variable.variable,
      value: variable.value,
      id: variable.id
    };
    e.dataTransfer.setData('text/plain', JSON.stringify(variableData));
    e.dataTransfer.effectAllowed = 'copy';
  };

  // Manejar arrastre de acción rápida
  const handleActionDrag = (e, action) => {
    const actionData = {
      type: 'quick_action',
      name: action.name,
      content: action.action,
      id: action.id
    };
    e.dataTransfer.setData('text/plain', JSON.stringify(actionData));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const renderTemplates = () => (
    <div className="tool-category">
      <div className="category-header">
        <h4>📋 Plantillas de Prompts</h4>
        <span className="category-count">({promptTemplates.length})</span>
      </div>
      <div className="tool-items">
        {promptTemplates.map((template) => (
          <div
            key={template.id}
            className="tool-item template-item"
            draggable
            onDragStart={(e) => handleTemplateDrag(e, template)}
            title={template.description}
          >
            <div className="tool-icon">{template.icon}</div>
            <div className="tool-content">
              <div className="tool-name">{template.name}</div>
              <div className="tool-description">{template.description}</div>
            </div>
            <div className="tool-drag-hint">⋮⋮</div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderVariables = () => (
    <div className="tool-category">
      <div className="category-header">
        <h4>🔧 Variables Dinámicas</h4>
        <span className="category-count">({dynamicVariables.length})</span>
      </div>
      <div className="tool-items">
        {dynamicVariables.map((variable) => (
          <div
            key={variable.id}
            className="tool-item variable-item"
            draggable
            onDragStart={(e) => handleVariableDrag(e, variable)}
            title={`Valor actual: ${variable.value}`}
          >
            <div className="tool-icon">{variable.icon}</div>
            <div className="tool-content">
              <div className="tool-name">{variable.name}</div>
              <div className="variable-code">{variable.variable}</div>
              <div className="variable-value">→ {variable.value}</div>
            </div>
            <div className="tool-drag-hint">⋮⋮</div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderQuickActions = () => (
    <div className="tool-category">
      <div className="category-header">
        <h4>⚡ Acciones Rápidas</h4>
        <span className="category-count">({quickActions.length})</span>
      </div>
      <div className="tool-items">
        {quickActions.map((action) => (
          <div
            key={action.id}
            className="tool-item action-item"
            draggable
            onDragStart={(e) => handleActionDrag(e, action)}
            title={action.description}
          >
            <div className="tool-icon">{action.icon}</div>
            <div className="tool-content">
              <div className="tool-name">{action.name}</div>
              <div className="tool-description">{action.description}</div>
              <div className="action-preview">"{action.action}"</div>
            </div>
            <div className="tool-drag-hint">⋮⋮</div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="toolbox-panel">
      <div className="toolbox-header">
        <h3>🧰 Caja de Herramientas</h3>
        <div className="toolbox-subtitle">
          Arrastra elementos al constructor de prompts
        </div>
      </div>

      <div className="toolbox-categories">
        <div className="category-tabs">
          <button
            className={`category-tab ${activeToolCategory === 'templates' ? 'active' : ''}`}
            onClick={() => setActiveToolCategory('templates')}
          >
            📋 Plantillas
          </button>
          <button
            className={`category-tab ${activeToolCategory === 'variables' ? 'active' : ''}`}
            onClick={() => setActiveToolCategory('variables')}
          >
            🔧 Variables
          </button>
          <button
            className={`category-tab ${activeToolCategory === 'actions' ? 'active' : ''}`}
            onClick={() => setActiveToolCategory('actions')}
          >
            ⚡ Acciones
          </button>
        </div>

        <div className="category-content">
          {activeToolCategory === 'templates' && renderTemplates()}
          {activeToolCategory === 'variables' && renderVariables()}
          {activeToolCategory === 'actions' && renderQuickActions()}
        </div>
      </div>

      <div className="toolbox-help">
        <div className="help-header">💡 Cómo usar</div>
        <div className="help-content">
          <p>• Arrastra elementos al constructor de prompts</p>
          <p>• Las plantillas proporcionan estructura completa</p>
          <p>• Las variables se reemplazan automáticamente</p>
          <p>• Las acciones rápidas son prefijos útiles</p>
        </div>
      </div>
    </div>
  );
};

export default ToolboxPanel;
