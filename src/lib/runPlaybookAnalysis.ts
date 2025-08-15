import { analyzeMarketingPlaybook } from './playbookAnalyzer';
import * as fs from 'fs';

// Función para ejecutar el análisis
function runAnalysis() {
  const folderPath = '/home/kuaik/Documents/proyects/marketing_automation/public/marketingPlaybook';
  
  console.log('Iniciando análisis de Marketing Playbook...');
  console.log(`Carpeta: ${folderPath}`);
  
  try {
    const result = analyzeMarketingPlaybook(folderPath);
    
    console.log('\n=== RESUMEN DEL ANÁLISIS ===');
    console.log(`Total de archivos encontrados: ${result.totalFiles}`);
    console.log(`Archivos procesados exitosamente: ${result.processedFiles}`);
    console.log(`Errores encontrados: ${result.errors.length}`);
    
    if (result.errors.length > 0) {
      console.log('\n=== ERRORES ===');
      result.errors.forEach(error => console.log(`- ${error}`));
    }
    
    console.log('\n=== PRIMEROS 5 ITEMS PROCESADOS ===');
    result.items.slice(0, 5).forEach(item => {
      console.log(`\nID: ${item.id}`);
      console.log(`Título: ${item.title}`);
      console.log(`Tipo: ${item.type}`);
      console.log(`Archivo: ${item.filename}`);
      if (item.shortDescription) {
        console.log(`Descripción: ${item.shortDescription}`);
      }
      if (item.author) {
        console.log(`Autor: ${item.author}`);
      }
      console.log(`Contenido (preview): ${item.content.substring(0, 100)}...`);
    });
    
    // Generar el JSON completo
    const jsonOutput = JSON.stringify(result.items, null, 2);
    
    console.log('\n=== GUARDANDO ARCHIVO JSON ===');
    const outputPath = '/home/kuaik/Documents/proyects/marketing_automation/public/marketing-playbook-analyzed.json';
    fs.writeFileSync(outputPath, jsonOutput, 'utf8');
    console.log(`JSON guardado en: ${outputPath}`);
    
    // Mostrar estadísticas por tipo
    console.log('\n=== ESTADÍSTICAS POR TIPO ===');
    const typeStats = result.items.reduce((acc, item) => {
      acc[item.type] = (acc[item.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    Object.entries(typeStats).forEach(([type, count]) => {
      console.log(`${type}: ${count} archivos`);
    });
    
  } catch (error) {
    console.error('Error durante el análisis:', error);
  }
}

// Ejecutar el análisis
runAnalysis();

export { runAnalysis };
