import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Document } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  FileTextIcon, 
  FileIcon
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

// Función para obtener el icono adecuado según el tipo de documento
const getDocumentIcon = (fileType: string) => {
  switch (fileType.toLowerCase()) {
    case 'pdf':
      return <FileTextIcon className="h-5 w-5 text-red-500" />;
    case 'doc':
    case 'docx':
      return <FileTextIcon className="h-5 w-5 text-blue-500" />;
    default:
      return <FileIcon className="h-5 w-5" />;
  }
};

// Función para calcular tiempo relativo
const getTimeAgo = (date: Date) => {
  const now = new Date();
  const diff = now.getTime() - new Date(date).getTime();
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days > 0) return `Actualizado hace ${days} día${days > 1 ? 's' : ''}`;
  
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours > 0) return `Actualizado hace ${hours} hora${hours > 1 ? 's' : ''}`;
  
  return "Actualizado recientemente";
};

export function RecentDocuments() {
  const { data: documents, isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });

  return (
    <Card className="card-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg font-heading">Documentos Recientes</CardTitle>
          <Link href="/documentos">
            <a className="text-primary text-sm hover:underline">Ver todos</a>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ul className="px-3">
          {isLoading ? (
            // Skeleton loader para documentos
            [...Array(3)].map((_, index) => (
              <li key={index} className="py-2">
                <div className="flex items-center p-2">
                  <Skeleton className="h-8 w-8 mr-3 rounded" />
                  <div className="flex-1">
                    <Skeleton className="h-5 w-40 mb-1" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              </li>
            ))
          ) : (
            documents?.slice(0, 3).map((document) => (
              <li key={document.id}>
                <Link href={`/documentos/${document.id}`}>
                  <a className="flex items-center p-2 hover:bg-neutral-100 rounded transition-colors">
                    <div className="mr-3 text-neutral-500">
                      {getDocumentIcon(document.fileType)}
                    </div>
                    <div>
                      <p className="font-medium text-neutral-800 text-sm">{document.title}</p>
                      <p className="text-xs text-neutral-500">{getTimeAgo(document.updatedAt)}</p>
                    </div>
                  </a>
                </Link>
              </li>
            )) || (
              // Datos de ejemplo cuando no hay documentos
              [
                { 
                  id: 1, 
                  title: "Guía de Implementación del CIT", 
                  updatedAt: "Actualizado hace 3 días", 
                  fileType: "doc" 
                },
                { 
                  id: 2, 
                  title: "Normativa 2023 de Proyectos", 
                  updatedAt: "Actualizado hace 1 semana", 
                  fileType: "pdf" 
                },
                { 
                  id: 3, 
                  title: "Reporte Trimestral Q3", 
                  updatedAt: "Actualizado hace 2 semanas", 
                  fileType: "text" 
                }
              ].map((doc) => (
                <li key={doc.id}>
                  <Link href={`/documentos/${doc.id}`}>
                    <a className="flex items-center p-2 hover:bg-neutral-100 rounded transition-colors">
                      <div className="mr-3 text-neutral-500">
                        {getDocumentIcon(doc.fileType)}
                      </div>
                      <div>
                        <p className="font-medium text-neutral-800 text-sm">{doc.title}</p>
                        <p className="text-xs text-neutral-500">{doc.updatedAt}</p>
                      </div>
                    </a>
                  </Link>
                </li>
              ))
            )
          )}
        </ul>
      </CardContent>
    </Card>
  );
}
