import { useState } from "react";
import { Flag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { interactions } from "@/lib/api/endpoints/interactions";

const REASONS = [
  { value: "copyright", label: "Infracción de copyright" },
  { value: "duplicado", label: "Contenido duplicado" },
  { value: "mal_etiquetado", label: "Recurso mal etiquetado" },
  { value: "desnudez", label: "Contiene desnudez o contenido inapropiado" },
  { value: "otros", label: "Otros" },
] as const;

type ReasonValue = (typeof REASONS)[number]["value"];

export function ReportResourceDialog({ resourceId }: { resourceId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReasonValue>("copyright");
  const [detail, setDetail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setReason("copyright");
    setDetail("");
  };

  const submit = async () => {
    if (reason === "otros" && !detail.trim()) {
      toast.error("Indicá el motivo del reporte.");
      return;
    }
    setSubmitting(true);
    try {
      await interactions.reportResource(resourceId, {
        reason,
        detail: detail.trim() || undefined,
      });
      toast.success("Reporte enviado. ¡Gracias por avisarnos!");
      setOpen(false);
      reset();
    } catch {
      toast.error("No pudimos enviar el reporte. Intentá de nuevo.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="text-muted-foreground hover:text-destructive"
          aria-label="Reportar recurso"
        >
          <Flag className="mr-2 h-4 w-4" />
          Reportar
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reportar recurso</DialogTitle>
          <DialogDescription>
            Contanos qué problema encontraste. Revisamos cada reporte.
          </DialogDescription>
        </DialogHeader>

        <RadioGroup
          value={reason}
          onValueChange={(v) => setReason(v as ReasonValue)}
          className="space-y-2"
        >
          {REASONS.map((r) => (
            <div key={r.value} className="flex items-center space-x-2">
              <RadioGroupItem value={r.value} id={`report-${r.value}`} />
              <Label htmlFor={`report-${r.value}`} className="font-normal">
                {r.label}
              </Label>
            </div>
          ))}
        </RadioGroup>

        {reason === "otros" && (
          <div className="space-y-1.5">
            <Label htmlFor="report-detail">Motivo</Label>
            <Textarea
              id="report-detail"
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="Describí el motivo del reporte…"
              rows={3}
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground">{detail.length}/500</p>
          </div>
        )}

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => setOpen(false)}
            disabled={submitting}
          >
            Cancelar
          </Button>
          <Button onClick={submit} disabled={submitting}>
            {submitting ? "Enviando…" : "Enviar reporte"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
