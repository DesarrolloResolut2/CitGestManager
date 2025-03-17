import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-white border-t border-neutral-200 py-4 px-6 mt-auto">
      <div className="flex flex-col md:flex-row justify-between items-center">
        <div className="text-sm text-neutral-500 mb-2 md:mb-0">
          &copy; {new Date().getFullYear()} CITGEST - Plataforma de Centros de Innovación Territorial
        </div>
        <div className="flex space-x-4">
          <Link href="/soporte">
            <a className="text-sm text-neutral-600 hover:text-primary">Ayuda</a>
          </Link>
          <Link href="#">
            <a className="text-sm text-neutral-600 hover:text-primary">Privacidad</a>
          </Link>
          <Link href="#">
            <a className="text-sm text-neutral-600 hover:text-primary">Términos</a>
          </Link>
          <Link href="#">
            <a className="text-sm text-neutral-600 hover:text-primary">Contacto</a>
          </Link>
        </div>
      </div>
    </footer>
  );
}
