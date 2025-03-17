import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export default function Governance() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 flex-1">
          <h1 className="text-2xl font-heading font-semibold mb-6">Gobernanza</h1>
          
          <div className="text-center py-12">
            <p className="text-neutral-500">
              Sección en desarrollo. Aquí se mostrará la información de gobernanza, directorio CIT y documentos normativos.
            </p>
          </div>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}
