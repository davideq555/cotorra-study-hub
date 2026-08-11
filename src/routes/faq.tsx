import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "Preguntas frecuentes · Cotorra" },
      {
        name: "description",
        content:
          "Resolvé tus dudas sobre Cotorra: qué es, cómo funciona, quiénes la usan, costos, app móvil y qué contenido se puede publicar.",
      },
      { property: "og:title", content: "Preguntas frecuentes · Cotorra" },
      {
        property: "og:description",
        content:
          "Todo lo que necesitás saber para empezar a compartir y encontrar material de estudio en Cotorra.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FaqPage,
});

const faqs = [
  {
    q: "¿Qué es Cotorra?",
    a: "Cotorra es una comunidad académica donde estudiantes, docentes y colaboradores comparten y encuentran material de estudio: apuntes, resúmenes, libros, exámenes, presentaciones y tesis, organizados por carrera, materia y año académico.",
  },
  {
    q: "¿Cómo usar Cotorra?",
    a: "Creá tu cuenta gratis, completá tu carrera y materias, y empezá a explorar recursos con el buscador y los filtros. Podés previsualizar cada recurso, descargarlo, guardarlo en favoritos, valorarlo con estrellas y dejar comentarios. Para aportar, entrá en “Subir” y publicá un archivo o un enlace externo.",
  },
  {
    q: "¿Cómo funciona Cotorra?",
    a: "El contenido lo aporta la propia comunidad. Cada recurso se publica con su tipo, formato, materia y etiquetas, y se muestra con un visualizador adaptado al formato (PDF, imágenes, documentos, enlaces). Las valoraciones, comentarios y reportes ayudan a que el mejor material quede visible y a que el contenido inapropiado se revise y elimine.",
  },
  {
    q: "¿Quiénes usan Cotorra?",
    a: "Principalmente estudiantes universitarios y de nivel terciario. También docentes que comparten material de cátedra y colaboradores que ayudan a curar, etiquetar y moderar los recursos publicados.",
  },
  {
    q: "¿Tienen alguna aplicación para celulares?",
    a: "Sí, pero está en fase beta y por ahora solo para Android. Mientras tanto, el sitio web es totalmente responsive y funciona bien desde cualquier celular.",
  },
  {
    q: "¿Cuáles son los costos de uso?",
    a: "Usar Cotorra es gratis: crear tu cuenta, explorar, descargar y publicar recursos no tiene costo. La plataforma se sostiene con el aporte de la comunidad a traves de donaciones.",
  },
  {
    q: "¿Qué contenido se puede publicar?",
    a: "Material académico propio o de libre distribución: apuntes, resúmenes, prácticos, exámenes, presentaciones, tesis y enlaces alojados en sitios permitidos (Google Drive, YouTube, GitHub, Mega, Archive.org, entre otros). No se permite contenido con derechos de autor sin autorización, material duplicado, mal etiquetado, con desnudez o ajeno al ámbito académico.",
  },
];

function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm font-medium text-primary">Ayuda</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">
        Preguntas frecuentes
      </h1>
      <p className="mt-3 text-muted-foreground">
        Todo lo que necesitás saber para aprovechar Cotorra al máximo.
      </p>

      <Accordion type="single" collapsible className="mt-8">
        {faqs.map((item) => (
          <AccordionItem key={item.q} value={item.q}>
            <AccordionTrigger className="text-left text-base font-medium">
              {item.q}
            </AccordionTrigger>
            <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
              {item.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <div className="mt-10 rounded-lg border border-border bg-muted/30 p-6 text-center">
        <h2 className="font-display text-lg font-semibold">
          ¿No encontraste tu respuesta?
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Explorá los recursos o sumate a la comunidad para preguntar.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link to="/recursos">Explorar recursos</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/registro">Crear cuenta</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
