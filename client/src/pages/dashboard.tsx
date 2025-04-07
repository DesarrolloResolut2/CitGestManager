import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { DashboardCards } from "@/components/dashboard/dashboard-cards";
import { RecentProjects } from "@/components/dashboard/recent-projects";
import { UpcomingEvents } from "@/components/dashboard/upcoming-events";
import { TerritoryOverview } from "@/components/dashboard/territory-overview";
import { PerformanceMetrics } from "@/components/dashboard/performance-metrics";
import { RecentDocuments } from "@/components/dashboard/recent-documents";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  HeartIcon, 
  MessageCircleIcon, 
  BookmarkIcon, 
  SendIcon, 
  MoreHorizontalIcon,
  MapPinIcon,
  BarChart3Icon,
  ClipboardIcon,
  DocumentIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";

// Importamos el logo de REDCIT
import RedCITLogo from "@/assets/redcit-logo.png";

// Stories de muestra - en una aplicación real vendrían de una API
const stories = [
  { id: 1, name: "Centro CIT", avatar: RedCITLogo, isActive: true },
  { id: 2, name: "Proyectos", avatar: RedCITLogo, isActive: true },
  { id: 3, name: "Eventos", avatar: RedCITLogo, isActive: false },
  { id: 4, name: "Documentos", avatar: RedCITLogo, isActive: false },
];

// Componente Instagram Story Circle
const StoryCircle = ({ name, avatar, isActive }: { name: string, avatar: string, isActive: boolean }) => (
  <div className="flex flex-col items-center space-y-1">
    <div className={`${isActive ? 'bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500' : 'bg-gray-200'} p-0.5 rounded-full`}>
      <div className="bg-white p-0.5 rounded-full">
        <Avatar className="h-16 w-16 border-2 border-white">
          <AvatarImage src={avatar} alt={name} />
          <AvatarFallback>{name.substring(0, 2)}</AvatarFallback>
        </Avatar>
      </div>
    </div>
    <span className="text-xs text-gray-800 font-medium truncate max-w-[70px] text-center">{name}</span>
  </div>
);

// Componente de publicación estilo Instagram
const InstagramStylePost = ({ 
  title, 
  content, 
  image, 
  author = "CITGEST", 
  location = "Centro de Innovación", 
  likes = 42,
  comments = 5,
  timeAgo = "2h"
}: { 
  title: string, 
  content: React.ReactNode, 
  image?: string, 
  author?: string,
  location?: string,
  likes?: number,
  comments?: number,
  timeAgo?: string
}) => (
  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-6 shadow-sm">
    {/* Cabecera */}
    <div className="flex items-center justify-between p-3 border-b border-gray-100">
      <div className="flex items-center space-x-3">
        <Avatar className="h-8 w-8">
          <AvatarImage src={RedCITLogo} alt={author} />
          <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white">
            {author.substring(0, 2)}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="font-semibold text-sm">{author}</div>
          <div className="text-xs text-gray-500 flex items-center">
            <MapPinIcon className="h-3 w-3 mr-1" />
            {location}
          </div>
        </div>
      </div>
      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
        <MoreHorizontalIcon className="h-5 w-5" />
      </Button>
    </div>
    
    {/* Contenido/Imagen */}
    <div>
      {image ? (
        <img src={image} alt={title} className="w-full aspect-square object-cover" />
      ) : (
        <div className="p-4 bg-gradient-to-r from-gray-50 to-white">
          <h3 className="font-bold text-lg mb-2">{title}</h3>
          <div className="text-gray-700">{content}</div>
        </div>
      )}
    </div>
    
    {/* Acciones */}
    <div className="p-3">
      <div className="flex justify-between mb-2">
        <div className="flex space-x-4">
          <Button variant="ghost" size="sm" className="text-black hover:text-red-500 px-0">
            <HeartIcon className="h-6 w-6 mr-1" />
          </Button>
          <Button variant="ghost" size="sm" className="text-black px-0">
            <MessageCircleIcon className="h-6 w-6 mr-1" />
          </Button>
          <Button variant="ghost" size="sm" className="text-black px-0">
            <SendIcon className="h-6 w-6 mr-1" />
          </Button>
        </div>
        <Button variant="ghost" size="sm" className="text-black px-0">
          <BookmarkIcon className="h-6 w-6" />
        </Button>
      </div>
      
      {/* Me gusta y comentarios */}
      <div className="text-sm">
        <p className="font-semibold">{likes} Me gusta</p>
        {comments > 0 && (
          <p className="text-gray-500">Ver los {comments} comentarios</p>
        )}
        <p className="text-gray-400 text-xs mt-1">{timeAgo}</p>
      </div>
    </div>
  </div>
);

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Barra lateral */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      {/* Contenido principal */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <Header onToggleSidebar={toggleSidebar} />
        
        {/* Contenido del Dashboard estilo Instagram */}
        <div className="max-w-screen-lg mx-auto w-full pt-6 pb-20 px-4">
          {/* Instagram Stories */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6">
            <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-hide">
              {stories.map(story => (
                <StoryCircle key={story.id} {...story} />
              ))}
            </div>
          </div>
          
          {/* Dashboard Cards como Instagram Stories */}
          <div className="mb-6">
            <DashboardCards />
          </div>
          
          {/* Contenido principal - Feed estilo Instagram */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feed (publicaciones) */}
            <div className="md:col-span-2 space-y-4">
              {/* Proyectos Recientes como post */}
              <InstagramStylePost 
                title="Proyectos activos" 
                content={<RecentProjects />}
                author="CITGEST Proyectos"
                location="Centro de Innovación"
                likes={24}
                comments={3}
                timeAgo="3h"
              />
              
              {/* Mapa del territorio como post */}
              <InstagramStylePost 
                title="Mapa territorial" 
                content={<TerritoryOverview />}
                author="CITGEST Territorio"
                location="Mapa interactivo"
                likes={18}
                comments={2}
                timeAgo="5h"
              />
            </div>
            
            {/* Sidebar Derecho - Estilo Instagram */}
            <div className="hidden md:block space-y-6">
              {/* Eventos próximos */}
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="p-4 border-b border-gray-100">
                  <h3 className="font-bold">Eventos próximos</h3>
                </div>
                <div className="p-0">
                  <UpcomingEvents />
                </div>
              </div>
              
              {/* Métricas de rendimiento */}
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="p-4 border-b border-gray-100">
                  <h3 className="font-bold">Métricas de rendimiento</h3>
                </div>
                <div className="p-0">
                  <PerformanceMetrics />
                </div>
              </div>
              
              {/* Documentos recientes */}
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="p-4 border-b border-gray-100">
                  <h3 className="font-bold">Documentos recientes</h3>
                </div>
                <div className="p-0">
                  <RecentDocuments />
                </div>
              </div>
              
              {/* Footer Links - Estilo Instagram */}
              <div className="p-4">
                <div className="flex flex-wrap text-xs text-gray-500 gap-2">
                  <a href="#" className="hover:underline">Acerca de</a>
                  <span className="text-gray-300">•</span>
                  <a href="#" className="hover:underline">Ayuda</a>
                  <span className="text-gray-300">•</span>
                  <a href="#" className="hover:underline">Privacidad</a>
                  <span className="text-gray-300">•</span>
                  <a href="#" className="hover:underline">Términos</a>
                  <span className="text-gray-300">•</span>
                  <a href="#" className="hover:underline">Contacto</a>
                </div>
                <div className="mt-4 text-xs text-gray-400">
                  © 2025 CITGEST - Todos los derechos reservados
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
