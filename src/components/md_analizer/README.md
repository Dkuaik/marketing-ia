# Markdown Analyzer

Un analizador potente y flexible para archivos Markdown con estructura específica que incluye frontmatter de clave-valor y contenido jerárquico organizado por indentación.

## Características

- ✅ **Frontmatter personalizado**: Parsea propiedades clave-valor al inicio del archivo
- ✅ **Estructura jerárquica**: Maneja contenido anidado basado en indentación
- ✅ **Referencias dinámicas**: Detecta y extrae referencias `[[nombre-pagina]]`
- ✅ **Múltiples tipos de contenido**: Headers, listas, texto, imágenes, enlaces
- ✅ **Metadatos**: Soporte para propiedades especiales como `logseq.order-list-type:: number`
- ✅ **JSON output**: Genera JSON estructurado para manipulación programática
- ✅ **Hook React**: `useMarkdownParser` para integración fácil
- ✅ **Componente visual**: UI para análisis interactivo

## Instalación

Los archivos ya están incluidos en tu proyecto en `src/components/md_analizer/`.

## Uso Básico

### 1. Parser directo

```typescript
import { MarkdownParser } from './components/md_analizer';

const markdownContent = `
product-stage:: [[idea]]
use-case:: [[Strategy]]
complexity:: [[Easy]]

- ## Description
  - ### Signs to do it
    - Your product launches get no traction
    - You are overwhelmed with new product ideas
`;

const parser = new MarkdownParser(markdownContent);
const result = parser.parse();

console.log('Frontmatter:', result.frontmatter);
console.log('Content:', result.content);
console.log('References:', result.references);
```

### 2. Hook React

```typescript
import { useMarkdownParser } from './components/md_analizer';

function MyComponent() {
  const {
    parsedData,
    jsonOutput,
    error,
    parseMarkdown,
    getReferences,
    getFrontmatterValue
  } = useMarkdownParser();

  const handleParse = () => {
    parseMarkdown(markdownContent);
  };

  const productStage = getFrontmatterValue('product-stage');
  const allReferences = getReferences();

  return (
    <div>
      <button onClick={handleParse}>Parsear</button>
      {parsedData && (
        <div>
          <p>Product Stage: {JSON.stringify(productStage)}</p>
          <p>Referencias: {allReferences.join(', ')}</p>
        </div>
      )}
    </div>
  );
}
```

### 3. Componente completo

```typescript
import { MarkdownAnalyzer } from './components/md_analizer';

function App() {
  return (
    <MarkdownAnalyzer 
      markdownContent={markdownContent}
      onAnalyzed={(result) => console.log('Analyzed:', result)}
    />
  );
}
```

## Estructura de Datos

### Frontmatter

Las propiedades al inicio del archivo se parsean como clave-valor:

```
product-stage:: [[idea]]           // Referencia
use-case:: [[Strategy]]            // Referencia  
complexity:: [[Easy]]              // Referencia
short-description:: Spot ungrowable product ideas  // Texto
public:: true                      // Boolean
```

### Contenido Jerárquico

La estructura se basa en indentación:

```
- ## Header (nivel 0)
  - ### Subheader (nivel 2)
    - Lista item (nivel 4)
      - Sub-item (nivel 6)
        logseq.order-list-type:: number  // Metadata
```

### JSON Output Example

```json
{
  "frontmatter": {
    "product-stage": {
      "type": "reference",
      "value": "idea"
    },
    "use-case": {
      "type": "reference", 
      "value": "Strategy"
    },
    "complexity": {
      "type": "reference",
      "value": "Easy"
    },
    "short-description": "Spot ungrowable product ideas",
    "public": true
  },
  "content": [
    {
      "type": "header",
      "level": 2,
      "content": "Description",
      "children": [
        {
          "type": "header",
          "level": 3,
          "content": "Signs to do it",
          "children": [
            {
              "type": "list_item",
              "level": 4,
              "content": "Your product launches get no traction",
              "children": [],
              "references": []
            }
          ],
          "references": []
        }
      ],
      "references": []
    }
  ],
  "references": ["idea", "Strategy", "Easy"]
}
```

## API Reference

### MarkdownParser

```typescript
class MarkdownParser {
  constructor(markdown: string)
  parse(): ParsedMarkdown
}
```

### useMarkdownParser Hook

```typescript
const {
  parsedData,           // ParsedMarkdown | null
  jsonOutput,           // string - JSON formateado
  error,                // string | null
  isLoading,            // boolean
  parseMarkdown,        // (content: string) => void
  clearResults,         // () => void
  getReferences,        // () => string[]
  getFrontmatterValue,  // (key: string) => any
  findNodesByType,      // (type: string) => ParsedNode[]
  searchInContent       // (searchTerm: string) => ParsedNode[]
} = useMarkdownParser(initialContent?, options?)
```

### Funciones Utilitarias

```typescript
// Crear parser
const parser = createMarkdownParser(content);

// Convertir a JSON directo
const json = parseMarkdownToJson(content);

// Extraer solo referencias
const refs = extractReferencesFromMarkdown(content);

// Extraer solo frontmatter
const frontmatter = getFrontmatterFromMarkdown(content);
```

## Tipos de Nodos

- `header`: Headers de markdown (`## Title`)
- `list_item`: Items de lista (`- Item`)
- `text`: Texto normal
- `image`: Imágenes (`![alt](url)`)
- `link`: Enlaces (`[text](url)`)
- `reference`: Referencias detectadas (`[[page-name]]`)

## Casos de Uso

1. **Análisis de documentación**: Extraer estructura y referencias
2. **Generación de índices**: Crear TOCs automáticos
3. **Validación de enlaces**: Verificar referencias a páginas
4. **Migración de datos**: Convertir markdown a otros formatos
5. **Análisis de contenido**: Buscar patrones y estadísticas
6. **Generación de grafos**: Mapear relaciones entre páginas

## Ejemplo Completo

Para ver el analizador en acción, usa el componente demo:

```typescript
import { MarkdownAnalyzerDemo } from './components/md_analizer';

function App() {
  return <MarkdownAnalyzerDemo />;
}
```

El demo incluye ejemplos interactivos y casos de uso comunes.
