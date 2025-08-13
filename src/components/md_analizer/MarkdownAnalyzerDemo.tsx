import React, { useState } from 'react';
import { MarkdownAnalyzer } from './MarkdownAnalyzer';
import { useMarkdownParser } from './useMarkdownParser';

const EXAMPLE_MARKDOWN = `product-stage:: [[idea]]
use-case:: [[Strategy]]
complexity:: [[Easy]]
short-description:: Spot ungrowable product ideas
author:: [Dan Kulkov](https://x.com/DanKulkov)
content-type:: [[Framework]]
exclude-from-graph-view:: false
public:: true

- ## Description
  - ### Signs to do it
    - Your product launches get no traction
    - You are overwhelmed with new product ideas
  - ### Results
    - Faster time to get first paying customer
    - Mental clarity and lack of FOMO
  - ### How it works
    - You can build almost every product idea. But you can grow only a few of them.
      
      This framework helps you to filter product ideas that are worth it by focusing on critical issues: positioning and distribution.
    - What do I understand about the market that my competitors don't?
      logseq.order-list-type:: number
      - Think of the to-do app market.
        
        Are there thousands of solutions? Yes. 
        
        Are there dozens of good and free solutions? Also yes.
        
        So, when a Solopreneur launches another to-do app, why would an audience ditch the current go-to solution?
- ## Examples
  - Let's apply **2 Marketing Insights Filter** to a **Running App**.
  - What do I understand about the market that my competitors don't?
    logseq.order-list-type:: number
    - Most people quit because they don't have custom programs for running
- ## Related frameworks
  - [[The Value Proposition Canvas]]
  - [[Lean canvas]]
  - [[Positioning]]`;

export const MarkdownAnalyzerDemo: React.FC = () => {
  const [markdownInput, setMarkdownInput] = useState<string>(EXAMPLE_MARKDOWN);
  const [activeTab, setActiveTab] = useState<'analyzer' | 'hooks'>('analyzer');

  const {
    parsedData,
    jsonOutput,
    error,
    isLoading,
    parseMarkdown,
    clearResults,
    getReferences,
    getFrontmatterValue,
    findNodesByType,
    searchInContent
  } = useMarkdownParser(markdownInput, { autoparse: false });

  const handleParseWithHook = () => {
    parseMarkdown(markdownInput);
  };

  const handleSearch = () => {
    const headers = findNodesByType('header');
    const listItems = findNodesByType('list_item');
    const productStage = getFrontmatterValue('product-stage');
    const searchResults = searchInContent('marketing');
    
    console.log('Headers found:', headers);
    console.log('List items found:', listItems);
    console.log('Product stage:', productStage);
    console.log('Search "marketing":', searchResults);
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Markdown Analyzer Demo</h1>
      
      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('analyzer')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'analyzer'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Componente Analyzer
            </button>
            <button
              onClick={() => setActiveTab('hooks')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'hooks'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Hook useMarkdownParser
            </button>
          </nav>
        </div>
      </div>

      {/* Input Area */}
      <div className="mb-6">
        <label htmlFor="markdown-input" className="block text-sm font-medium text-gray-700 mb-2">
          Contenido Markdown:
        </label>
        <textarea
          id="markdown-input"
          value={markdownInput}
          onChange={(e) => setMarkdownInput(e.target.value)}
          className="w-full h-64 p-3 border border-gray-300 rounded-md font-mono text-sm"
          placeholder="Pega aquí tu contenido markdown..."
        />
        <div className="mt-2 flex gap-2">
          <button
            onClick={() => setMarkdownInput(EXAMPLE_MARKDOWN)}
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            Cargar Ejemplo
          </button>
          <button
            onClick={() => setMarkdownInput('')}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Limpiar
          </button>
        </div>
      </div>

      {/* Content based on active tab */}
      {activeTab === 'analyzer' && (
        <MarkdownAnalyzer 
          markdownContent={markdownInput}
          onAnalyzed={(result) => console.log('Analyzed:', result)}
        />
      )}

      {activeTab === 'hooks' && (
        <div className="space-y-6">
          <div className="flex gap-4">
            <button
              onClick={handleParseWithHook}
              disabled={isLoading}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
            >
              {isLoading ? 'Parseando...' : 'Parsear con Hook'}
            </button>
            <button
              onClick={handleSearch}
              disabled={!parsedData}
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
            >
              Buscar Ejemplos
            </button>
            <button
              onClick={clearResults}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Limpiar Resultados
            </button>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              Error: {error}
            </div>
          )}

          {parsedData && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">Referencias encontradas</h3>
                <div className="bg-gray-100 p-3 rounded">
                  {getReferences().map((ref, index) => (
                    <span key={index} className="inline-block bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs mr-2 mb-2">
                      [[{ref}]]
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Frontmatter Values</h3>
                <div className="bg-gray-100 p-3 rounded space-y-1">
                  <div><strong>Product Stage:</strong> {JSON.stringify(getFrontmatterValue('product-stage'))}</div>
                  <div><strong>Use Case:</strong> {JSON.stringify(getFrontmatterValue('use-case'))}</div>
                  <div><strong>Complexity:</strong> {JSON.stringify(getFrontmatterValue('complexity'))}</div>
                  <div><strong>Public:</strong> {JSON.stringify(getFrontmatterValue('public'))}</div>
                </div>
              </div>

              <div className="lg:col-span-2">
                <h3 className="text-lg font-semibold mb-2">JSON Output (Hook)</h3>
                <textarea
                  value={jsonOutput}
                  readOnly
                  className="w-full h-96 p-3 font-mono text-sm border rounded bg-gray-50"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MarkdownAnalyzerDemo;
