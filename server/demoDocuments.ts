import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { documents } from "@shared/schema";
import { count, sql } from "drizzle-orm";

// Función para insertar documentos de demostración en la base de datos
export async function insertDemoDocuments() {
  // Configuración de la conexión a la base de datos
  const connectionString = process.env.DATABASE_URL || "";
  const client = postgres(connectionString);
  const db = drizzle(client);

  console.log("Insertando documentos de demostración...");

  try {
    // Verificar si ya hay documentos
    const existingDocs = await db.select({ value: count() }).from(documents);
    
    if (existingDocs[0].value > 0) {
      console.log(`Ya existen ${existingDocs[0].value} documentos en la base de datos.`);
      return;
    }

    // Lista de documentos de demostración
    const demoDocuments = [
      {
        title: "Plan Estratégico Red CIT 2025-2030",
        description: "Documento marco que establece las líneas estratégicas y objetivos para la Red de Centros de Innovación Territorial",
        type: "normativa",
        filePath: "/documentos/plan-estrategico-redcit.pdf",
        fileType: "application/pdf",
        uploadedBy: 1, // admin
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: "Manual de Procedimientos CIT",
        description: "Guía detallada sobre los procedimientos y protocolos para la gestión de Centros de Innovación Territorial",
        type: "guía",
        filePath: "/documentos/manual-procedimientos.pdf",
        fileType: "application/pdf",
        uploadedBy: 1, // admin
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: "Normativa de Requisitos para Centros CIT",
        description: "Marco legal y regulatorio que deben cumplir todos los centros pertenecientes a la Red CIT",
        type: "normativa",
        filePath: "/documentos/normativa-requisitos.pdf",
        fileType: "application/pdf",
        uploadedBy: 1, // admin
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: "Protocolo de Evaluación de Impacto Territorial",
        description: "Metodología y métricas para evaluar el impacto de los proyectos e iniciativas de los CIT en el territorio",
        type: "protocolo",
        filePath: "/documentos/protocolo-evaluacion.pdf",
        fileType: "application/pdf",
        uploadedBy: 1, // admin
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: "Informe Anual Red CIT 2024",
        description: "Análisis de resultados, logros y desafíos de la Red CIT durante el año 2024",
        type: "reporte",
        filePath: "/documentos/informe-anual-2024.pdf",
        fileType: "application/pdf",
        uploadedBy: 1, // admin
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: "Guía de Buenas Prácticas en Innovación Territorial",
        description: "Recopilación de casos de éxito y lecciones aprendidas en la implementación de proyectos de innovación territorial",
        type: "guía",
        filePath: "/documentos/buenas-practicas.pdf",
        fileType: "application/pdf",
        uploadedBy: 1, // admin
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: "Protocolo de Inclusión Comunitaria",
        description: "Lineamientos para asegurar la participación inclusiva de las comunidades locales en los proyectos CIT",
        type: "protocolo",
        filePath: "/documentos/inclusion-comunitaria.pdf",
        fileType: "application/pdf",
        uploadedBy: 1, // admin
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: "Estudio de Impacto Socioeconómico de CITs en Zonas Rurales",
        description: "Análisis del impacto de los Centros de Innovación Territorial en el desarrollo económico y social de áreas rurales",
        type: "reporte",
        filePath: "/documentos/impacto-rural.pdf",
        fileType: "application/pdf",
        uploadedBy: 1, // admin
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: "Memoria Técnica: Simposio de Innovación Territorial 2024",
        description: "Resumen de ponencias, conclusiones y propuestas del encuentro anual de la Red CIT",
        type: "reporte",
        filePath: "/documentos/memoria-simposio.pdf",
        fileType: "application/pdf",
        uploadedBy: 2, // usuario básico
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: "Directiva Europea sobre Centros de Innovación Regional",
        description: "Marco normativo europeo que establece criterios y lineamientos para centros de innovación regional",
        type: "normativa",
        filePath: "/documentos/directiva-europea.pdf",
        fileType: "application/pdf",
        uploadedBy: 1, // admin
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    // Insertar documentos
    const insertResult = await db.insert(documents).values(demoDocuments);
    console.log("Documentos de demostración insertados correctamente:", insertResult);
  } catch (error) {
    console.error("Error al insertar documentos de demostración:", error);
  } finally {
    // Cerrar la conexión
    await client.end();
  }
}