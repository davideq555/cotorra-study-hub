import {
  FileText,
  FileSpreadsheet,
  Presentation,
  FileArchive,
  ExternalLink,
  Link as LinkIcon,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Resource } from "@/lib/api/types";

function OfficePreview({ url, label }: { url: string; label: string }) {
  const embed = `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`;
  return (
    <iframe
      src={embed}
      title={label}
      className="h-[70vh] w-full rounded-lg border border-border bg-muted"
    />
  );
}

function Fallback({
  icon: Icon,
  title,
  resource,
}: {
  icon: typeof FileText;
  title: string;
  resource: Resource;
}) {
  return (
    <div className="flex h-[40vh] flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center">
      <Icon className="h-12 w-12 text-muted-foreground" />
      <div>
        <p className="font-display text-base font-semibold">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          La previsualización no está disponible para este formato.
        </p>
      </div>
      {resource.fileUrl && (
        <Button asChild>
          <a href={resource.fileUrl} target="_blank" rel="noreferrer" download>
            <Download className="mr-2 h-4 w-4" /> Descargar archivo
          </a>
        </Button>
      )}
    </div>
  );
}

export function FormatViewer({ resource }: { resource: Resource }) {
  switch (resource.format) {
    case "PDF":
      return resource.fileUrl ? (
        <object
          data={resource.fileUrl}
          type="application/pdf"
          className="h-[80vh] w-full rounded-lg border border-border bg-muted"
        >
          <iframe
            src={resource.fileUrl}
            title={resource.title}
            className="h-full w-full"
          />
        </object>
      ) : (
        <Fallback icon={FileText} title="PDF no disponible" resource={resource} />
      );

    case "IMAGEN":
      return resource.fileUrl ? (
        <div className="overflow-hidden rounded-lg border border-border bg-muted">
          <img
            src={resource.fileUrl}
            alt={resource.title}
            className="max-h-[80vh] w-full object-contain"
          />
        </div>
      ) : (
        <Fallback icon={FileText} title="Imagen no disponible" resource={resource} />
      );

    case "DOCUMENTO":
      return resource.fileUrl ? (
        <OfficePreview url={resource.fileUrl} label={resource.title} />
      ) : (
        <Fallback icon={FileText} title="Documento" resource={resource} />
      );

    case "PRESENTACION":
      return resource.fileUrl ? (
        <OfficePreview url={resource.fileUrl} label={resource.title} />
      ) : (
        <Fallback icon={Presentation} title="Presentación" resource={resource} />
      );

    case "HOJA_CALCULO":
      return resource.fileUrl ? (
        <OfficePreview url={resource.fileUrl} label={resource.title} />
      ) : (
        <Fallback icon={FileSpreadsheet} title="Hoja de cálculo" resource={resource} />
      );

    case "ENLACE":
      return (
        <div className="flex flex-col items-start gap-4 rounded-lg border border-border bg-card p-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <LinkIcon className="h-4 w-4" /> Recurso externo
          </div>
          <a
            href={resource.linkUrl}
            target="_blank"
            rel="noreferrer"
            className="break-all font-display text-lg font-semibold text-primary hover:underline"
          >
            {resource.linkUrl}
          </a>
          <Button asChild>
            <a href={resource.linkUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="mr-2 h-4 w-4" /> Abrir enlace
            </a>
          </Button>
        </div>
      );

    case "ZIP":
      return <Fallback icon={FileArchive} title="Archivo comprimido" resource={resource} />;

    default:
      return <Fallback icon={FileText} title="Archivo" resource={resource} />;
  }
}
