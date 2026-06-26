import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground font-bold">
              C
            </span>
            <span className="font-display text-lg font-semibold">Cotorra</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Comunidad académica para compartir y encontrar material de estudio.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Producto</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/recursos" className="hover:text-foreground">Explorar</Link></li>
            <li><Link to="/registro" className="hover:text-foreground">Crear cuenta</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Comunidad</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Reglas</li>
            <li>Guía de contribución</li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Legal</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Términos</li>
            <li>Privacidad</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Cotorra. Hecho con 💚 para estudiantes.
      </div>
    </footer>
  );
}
