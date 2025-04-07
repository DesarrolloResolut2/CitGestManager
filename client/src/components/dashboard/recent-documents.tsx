import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Document } from "@shared/schema";
import { 
  FileTextIcon, 
  FileIcon,
  FileTypeIcon,
  FileSpreadsheetIcon,
  PresentationIcon,
  ImageIcon,
  ArrowRightIcon,
  FolderIcon
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Función para obtener el icono adecuado según el tipo de documento
const getDocumentIcon = (fileType: string) => {
  const iconClasses = "h-6 w-6";
  
  switch (fileType.toLowerCase()) {
    case 'pdf':
      return <FileTypeIcon className={cn(iconClasses, "text-red-500")} />;
    case 'doc':
    case 'docx':
      return <FileTextIcon className={cn(iconClasses, "text-blue-500")} />;
    case 'xls':
    case 'xlsx':
      return <FileSpreadsheetIcon className={cn(iconClasses, "text-green-500")} />;
    case 'ppt':
    case 'pptx':
      return <PresentationIcon className={cn(iconClasses, "text-orange-500")} />;
    case 'jpg':
    case 'png':
    case 'gif':
      return <ImageIcon className={cn(iconClasses, "text-purple-500")} />;
    default:
      return <FileIcon className={cn(iconClasses, "text-gray-500")} />;
  }
};

// Función para obtener el color de fondo según el tipo de documento
const getDocumentColor = (fileType: string) => {
  switch (fileType.toLowerCase()) {
    case 'pdf':
      return "bg-red-50 border-red-100";
    case 'doc':
    case 'docx':
      return "bg-blue-50 border-blue-100";
    case 'xls':
    case 'xlsx':
      return "bg-green-50 border-green-100";
    case 'ppt':
    case 'pptx':
      return "bg-orange-50 border-orange-100";
    case 'jpg':
    case 'png':
    case 'gif':
      return "bg-purple-50 border-purple-100";
    default:
      return "bg-gray-50 border-gray-100";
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
    <div className="bg-white rounded-xl overflow-hidden shadow-lg">
      {/* Cabecera con gradiente */}
      <div className="bg-gradient-to-r from-green-500 to-teal-600 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-white">Biblioteca de Documentos</h2>
            <p className="text-green-100 text-sm mt-1">Documentos y recursos compartidos</p>
          </div>
          
          <Link href="/documentos">
            <Button 
              className="rounded-full bg-white/20 text-white hover:bg-white/30 border-0 gap-1.5"
              size="sm"
            >
              <span>Ver biblioteca</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
      
      {/* Contenido principal */}
      <div className="p-6">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl animate-pulse">
                <Skeleton className="h-12 w-12 rounded-lg" />
                <div className="flex-1">
                  <Skeleton className="h-5 w-48 mb-2" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {documents?.slice(0, 3).map((document) => (
              <Link key={document.id} href={`/documentos/${document.id}`}>
                <div className="flex items-start p-4 rounded-xl transition-all duration-200 hover:bg-gray-50 hover:shadow-md cursor-pointer border border-gray-100 hover:border-gray-200">
                  <div className={cn("h-12 w-12 rounded-lg border flex items-center justify-center mr-4", getDocumentColor(document.fileType))}>
                    {getDocumentIcon(document.fileType)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-800">{document.title}</h3>
                    <div className="flex items-center mt-1 text-xs text-gray-500">
                      <span>{document.fileType.toUpperCase()}</span>
                      <span className="mx-2">•</span>
                      <span>{getTimeAgo(document.updatedAt)}</span>
                    </div>
                  </div>
                </div>
              </Link>
            )) || (
              <div className="py-12 text-center">
                <div className="h-20 w-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FolderIcon className="h-10 w-10 text-green-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No hay documentos</h3>
                <p className="text-gray-500 max-w-md mx-auto mb-6">
                  No se ha encontrado ningún documento en el sistema. Puedes añadir nuevos documentos
                  desde la sección de biblioteca.
                </p>
                <Link href="/documentos">
                  <Button
                    className="bg-gradient-to-r from-green-500 to-teal-600 text-white hover:from-green-600 hover:to-teal-700"
                  >
                    Explorar biblioteca
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Pie con acción */}
      <div className="bg-gradient-to-r from-gray-50 to-green-50 p-4 flex justify-between items-center border-t border-gray-100">
        <p className="text-sm text-gray-500">
          {documents?.length ? `${documents.length} documentos disponibles` : 'No hay documentos disponibles'}
        </p>
        
        <Link href="/documentos">
          <Button 
            variant="outline" 
            className="border-green-200 text-green-600 hover:bg-green-50 transition-colors gap-1.5 rounded-full px-4"
          >
            <span>Ver todos</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
