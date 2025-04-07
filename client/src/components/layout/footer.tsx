import { Link } from "wouter";
import { HelpCircleIcon, ShieldIcon, FileTextIcon, MailIcon, MapIcon, PhoneIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      {/* Sección principal del footer */}
      <div className="container mx-auto py-6 px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Columna de logo y descripción */}
          <div>
            <div className="flex items-center mb-4">
              <div className="h-8 w-8 bg-primary/10 rounded-lg flex items-center justify-center mr-2">
                <span className="text-primary font-bold text-lg">C</span>
              </div>
              <h3 className="font-bold text-slate-800 text-lg">CITGEST</h3>
            </div>
            <p className="text-sm text-slate-500 mb-4 max-w-md">
              Plataforma avanzada para la gestión integral de Centros de Innovación Territorial, 
              facilitando la colaboración y el desarrollo regional sostenible.
            </p>
            <div className="flex space-x-3">
              <Button variant="outline" size="icon" className="rounded-full h-8 w-8 border-slate-200 hover:border-primary hover:text-primary">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                </svg>
              </Button>
              <Button variant="outline" size="icon" className="rounded-full h-8 w-8 border-slate-200 hover:border-primary hover:text-primary">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path>
                </svg>
              </Button>
              <Button variant="outline" size="icon" className="rounded-full h-8 w-8 border-slate-200 hover:border-primary hover:text-primary">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </Button>
              <Button variant="outline" size="icon" className="rounded-full h-8 w-8 border-slate-200 hover:border-primary hover:text-primary">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                  <rect x="2" y="9" width="4" height="12"></rect>
                  <circle cx="4" cy="4" r="2"></circle>
                </svg>
              </Button>
            </div>
          </div>

          {/* Columna de enlaces rápidos */}
          <div>
            <h4 className="font-semibold text-slate-800 mb-4 border-l-2 border-primary pl-3">Enlaces Rápidos</h4>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center space-x-2 mb-3">
                <HelpCircleIcon className="h-4 w-4 text-primary" />
                <button 
                  onClick={() => window.location.href = '/soporte'} 
                  className="text-sm text-slate-600 hover:text-primary transition-colors"
                >
                  Ayuda y Soporte
                </button>
              </div>
              <div className="flex items-center space-x-2 mb-3">
                <ShieldIcon className="h-4 w-4 text-primary" />
                <button 
                  onClick={() => window.location.href = '#'} 
                  className="text-sm text-slate-600 hover:text-primary transition-colors"
                >
                  Privacidad
                </button>
              </div>
              <div className="flex items-center space-x-2 mb-3">
                <FileTextIcon className="h-4 w-4 text-primary" />
                <button 
                  onClick={() => window.location.href = '#'} 
                  className="text-sm text-slate-600 hover:text-primary transition-colors"
                >
                  Términos de Uso
                </button>
              </div>
              <div className="flex items-center space-x-2 mb-3">
                <MailIcon className="h-4 w-4 text-primary" />
                <button 
                  onClick={() => window.location.href = '#'} 
                  className="text-sm text-slate-600 hover:text-primary transition-colors"
                >
                  Contacto
                </button>
              </div>
            </div>
          </div>

          {/* Columna de contacto */}
          <div>
            <h4 className="font-semibold text-slate-800 mb-4 border-l-2 border-primary pl-3">Contacto</h4>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <MapIcon className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <p className="text-sm text-slate-600">
                  Edif. CIT Teruel, Pl. del Seminario 2, 44003 Teruel, España
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <PhoneIcon className="h-5 w-5 text-primary" />
                <p className="text-sm text-slate-600">+34 978 618 XXX</p>
              </div>
              <div className="flex items-center space-x-3">
                <MailIcon className="h-5 w-5 text-primary" />
                <p className="text-sm text-slate-600">info@citgest.es</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sección de copyright */}
      <div className="bg-slate-50 py-4 border-t border-slate-200">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center">
          <div className="text-sm text-slate-500 mb-2 md:mb-0">
            &copy; {currentYear} CITGEST - Todos los derechos reservados
          </div>
          <div className="text-sm text-slate-500">
            Desarrollado con <span className="text-red-500">♥</span> para los Centros de Innovación Territorial
          </div>
        </div>
      </div>
    </footer>
  );
}
