// Test básico del parser en Node.js
const fs = require('fs');
const path = require('path');

// Simular el parser para test
class SimpleMarkdownParser {
  constructor(markdown) {
    this.lines = markdown.split('\n');
    this.currentIndex = 0;
  }

  parse() {
    const frontmatter = this.parseFrontmatter();
    const content = this.parseContent();
    const references = this.extractAllReferences(content);

    return {
      frontmatter,
      content,
      references
    };
  }

  parseFrontmatter() {
    const frontmatter = {};
    
    while (this.currentIndex < this.lines.length) {
      const line = this.lines[this.currentIndex].trim();
      
      if (line === '') {
        this.currentIndex++;
        break;
      }
      
      if (line.includes('::')) {
        const [key, value] = line.split('::').map(s => s.trim());
        
        let processedValue = value;
        
        if (value.includes('[[') && value.includes(']]')) {
          const references = this.extractReferences(value);
          if (references.length === 1 && value.trim() === `[[${references[0]}]]`) {
            processedValue = {
              type: 'reference',
              value: references[0]
            };
          } else {
            processedValue = {
              type: 'text_with_references',
              value: value,
              references: references
            };
          }
        } else if (value === 'true' || value === 'false') {
          processedValue = value === 'true';
        } else if (!isNaN(Number(value))) {
          processedValue = Number(value);
        }
        
        frontmatter[key] = processedValue;
        this.currentIndex++;
      } else {
        break;
      }
    }
    
    return frontmatter;
  }

  parseContent() {
    const nodes = [];
    
    while (this.currentIndex < this.lines.length) {
      const node = this.parseNode();
      if (node) {
        nodes.push(node);
      }
    }
    
    return nodes;
  }

  parseNode() {
    if (this.currentIndex >= this.lines.length) {
      return null;
    }

    const line = this.lines[this.currentIndex];
    const level = this.getIndentationLevel(line);
    const trimmedLine = line.trim();

    if (trimmedLine === '') {
      this.currentIndex++;
      return this.parseNode();
    }

    if (trimmedLine.startsWith('#')) {
      return this.parseHeader(line, level);
    }

    if (trimmedLine.startsWith('-') || trimmedLine.startsWith('*')) {
      return this.parseListItem(line, level);
    }

    return this.parseText(line, level);
  }

  parseHeader(line, level) {
    this.currentIndex++;
    const trimmedLine = line.trim();
    const headerLevel = (trimmedLine.match(/^#+/) || [''])[0].length || 1;
    const content = trimmedLine.replace(/^#+\s*/, '');
    
    return {
      type: 'header',
      level: headerLevel,
      content: content,
      children: [],
      references: this.extractReferences(content)
    };
  }

  parseListItem(line, level) {
    this.currentIndex++;
    const trimmedLine = line.trim();
    let content = trimmedLine.replace(/^[-*]\s*/, '');
    
    const metadata = {};
    if (content.includes('::')) {
      const parts = content.split('::');
      if (parts.length === 2) {
        const [key, value] = parts.map(s => s.trim());
        if (key.includes('.')) {
          metadata[key] = value;
          content = '';
        }
      }
    }

    return {
      type: 'list_item',
      level: level,
      content: content,
      children: [],
      metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
      references: this.extractReferences(content)
    };
  }

  parseText(line, level) {
    this.currentIndex++;
    const content = line.trim();
    
    if (content.includes('![') && content.includes('](')) {
      return {
        type: 'image',
        level: level,
        content: content,
        children: [],
        references: this.extractReferences(content)
      };
    }

    if (content.includes('[') && content.includes('](')) {
      return {
        type: 'link',
        level: level,
        content: content,
        children: [],
        references: this.extractReferences(content)
      };
    }

    return {
      type: 'text',
      level: level,
      content: content,
      children: [],
      references: this.extractReferences(content)
    };
  }

  getIndentationLevel(line) {
    const match = line.match(/^(\s*)/);
    return match ? match[1].length : 0;
  }

  extractReferences(text) {
    const regex = /\[\[([^\]]+)\]\]/g;
    const references = [];
    let match;
    
    while ((match = regex.exec(text)) !== null) {
      references.push(match[1]);
    }
    
    return references;
  }

  extractAllReferences(nodes) {
    const allReferences = new Set();
    
    const extractFromNode = (node) => {
      if (node.references) {
        node.references.forEach(ref => allReferences.add(ref));
      }
      if (node.children) {
        node.children.forEach(extractFromNode);
      }
    };
    
    nodes.forEach(extractFromNode);
    
    return Array.from(allReferences);
  }
}

// Test con el contenido del archivo
const testMarkdown = `product-stage:: [[idea]]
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
- ## Examples
  - Let's apply **2 Marketing Insights Filter** to a **Running App**.
- ## Related frameworks
  - [[The Value Proposition Canvas]]
  - [[Lean canvas]]
  - [[Positioning]]`;

console.log('=== TESTING MARKDOWN PARSER ===');

try {
  const parser = new SimpleMarkdownParser(testMarkdown);
  const result = parser.parse();
  
  console.log('✅ Parser executed successfully');
  console.log('\n--- FRONTMATTER ---');
  console.log(JSON.stringify(result.frontmatter, null, 2));
  
  console.log('\n--- REFERENCES ---');
  console.log('Total references found:', result.references.length);
  console.log('References:', result.references);
  
  console.log('\n--- CONTENT STRUCTURE ---');
  console.log('Top-level nodes:', result.content.length);
  result.content.forEach((node, index) => {
    console.log(`${index + 1}. ${node.type} (level ${node.level}): "${node.content}"`);
  });
  
  console.log('\n✅ Test completed successfully!');
  
} catch (error) {
  console.error('❌ Error parsing markdown:', error);
}
