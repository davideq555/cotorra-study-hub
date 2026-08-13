import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileUp, HelpCircle, Link2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { RESOURCE_TYPES, RESOURCE_TYPE_LABEL } from "@/lib/api/types";
import { mockMaterias } from "@/lib/api/mocks";
import { ALLOWED_DOMAIN_GROUPS, isAllowedUrl } from "@/lib/allowed-domains";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";


const baseSchema = {
  titulo: z.string().trim().min(3, "Mínimo 3 caracteres").max(150),
  autor: z.string().trim().min(2, "Requerido").max(120),
  descripcion: z.string().trim().min(10, "Contá un poco más").max(1000),
  tipo: z.coerce.number().int().min(1, "Elegí un tipo"),
  materia_id: z.coerce.number().int().min(1, "Elegí una materia"),
  año_academico: z.string().trim().regex(/^\d{4}$/, "Año en formato AAAA"),
};

const fileSchema = z.object({
  mode: z.literal("file"),
  ...baseSchema,
  url_externa: z.string().optional(),
});

const linkSchema = z.object({
  mode: z.literal("link"),
  ...baseSchema,
  url_externa: z.string().trim().url("URL inválida"),
});



const schema = z.discriminatedUnion("mode", [fileSchema, linkSchema]);
export type ResourceFormValues = z.infer<typeof schema>;

export interface ResourcePayload {
  titulo: string;
  url_externa: string;
  autor: string;
  descripcion: string;
  tipo: number;
  materia_id: number;
  año_academico: string;
  tags: string[];
}

export interface ResourceFormInitial {
  mode?: "file" | "link";
  titulo?: string;
  autor?: string;
  descripcion?: string;
  url_externa?: string;
  tipo?: number;
  materia_id?: number;
  año_academico?: string;
  tags?: string[];
}

interface Props {
  initial?: ResourceFormInitial;
  submitLabel: string;
  submittingLabel: string;
  fileRequired?: boolean;
  /** Oculta el toggle y el campo de archivo/enlace: la fuente no se puede cambiar. */
  lockSource?: boolean;
  /** Texto descriptivo de la fuente actual (nombre de archivo o URL). */
  sourceLabel?: string;
  confirmTitle?: string;
  confirmDescription?: string;
  onSubmit: (payload: ResourcePayload, file: File | null) => Promise<void>;
  onCancel: () => void;
}

export function ResourceForm({
  initial,
  submitLabel,
  submittingLabel,
  fileRequired = true,
  lockSource = false,
  sourceLabel,
  confirmTitle = "Confirmar publicación",
  confirmDescription = "Revisá los datos antes de continuar. Una vez confirmado, el recurso se enviará.",
  onSubmit,
  onCancel,
}: Props) {
  const [mode, setMode] = useState<"file" | "link">(initial?.mode ?? "file");
  const [file, setFile] = useState<File | null>(null);
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<ResourceFormValues | null>(null);

  const form = useForm<ResourceFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      mode: initial?.mode ?? "file",
      titulo: initial?.titulo ?? "",
      autor: initial?.autor ?? "",
      descripcion: initial?.descripcion ?? "",
      url_externa: initial?.url_externa ?? "",
      tipo: initial?.tipo,
      materia_id: initial?.materia_id,
      año_academico: initial?.año_academico ?? String(new Date().getFullYear()),
    } as ResourceFormValues,
  });

  const switchMode = (m: "file" | "link") => {
    setMode(m);
    form.setValue("mode", m);
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (!t || tags.includes(t) || tags.length >= 8) return;
    setTags([...tags, t]);
    setTagInput("");
  };

  const removeTag = (t: string) => setTags(tags.filter((x) => x !== t));

  const handleSubmit = (values: ResourceFormValues) => {
    if (!lockSource) {
      if (values.mode === "file" && fileRequired && !file) {
        form.setError("root", { message: "Adjuntá un archivo" });
        return;
      }
      if (values.mode === "link" && !isAllowedUrl(values.url_externa)) {
        form.setError("url_externa", {
          message: "Ese sitio no está permitido. Mirá la lista de sitios admitidos.",
        });
        return;
      }
    }
    form.clearErrors("root");
    setPendingValues(values);
    setConfirmOpen(true);
  };


  const confirmSubmit = async () => {
    if (!pendingValues) return;
    const values = pendingValues;
    setConfirmOpen(false);
    setSubmitting(true);
    try {
      await onSubmit(
        {
          titulo: values.titulo,
          url_externa: lockSource
            ? initial?.url_externa ?? ""
            : values.mode === "link"
              ? values.url_externa ?? ""
              : "",
          autor: values.autor,
          descripcion: values.descripcion,
          tipo: values.tipo,
          materia_id: values.materia_id,
          año_academico: values.año_academico,
          tags,
        },
        lockSource ? null : values.mode === "file" ? file : null,
      );
    } finally {
      setSubmitting(false);
      setPendingValues(null);
    }
  };

  return (
    <>
      {!lockSource && (
        <div className="mb-6 inline-flex rounded-lg border border-border bg-muted/40 p-1">
          <button
            type="button"
            onClick={() => switchMode("file")}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-1.5 text-sm font-medium transition ${
              mode === "file"
                ? "bg-background shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <FileUp className="h-4 w-4" /> Archivo
          </button>
          <button
            type="button"
            onClick={() => switchMode("link")}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-1.5 text-sm font-medium transition ${
              mode === "link"
                ? "bg-background shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Link2 className="h-4 w-4" /> Enlace externo
          </button>
        </div>
      )}

      <Card className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5">
            {lockSource ? (
              <div className="space-y-2">
                <Label>{mode === "link" ? "Enlace" : "Archivo"} actual</Label>
                <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm">
                  {mode === "link" ? (
                    <Link2 className="h-4 w-4 shrink-0 text-muted-foreground" />
                  ) : (
                    <FileUp className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                  <span className="truncate">
                    {sourceLabel ?? initial?.url_externa ?? "Documento adjunto"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  El archivo o enlace no se puede modificar desde acá.
                </p>
              </div>
            ) : mode === "file" ? (
              <div className="space-y-2">
                <Label>Archivo {!fileRequired && <span className="text-xs text-muted-foreground">(opcional, reemplaza el actual)</span>}</Label>
                <label
                  htmlFor="file-input"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 px-4 py-8 text-center transition hover:bg-muted/50"
                >
                  <Upload className="mb-2 h-6 w-6 text-muted-foreground" />
                  <span className="text-sm font-medium">
                    {file ? file.name : "Hacé clic para seleccionar un archivo"}
                  </span>
                  <span className="mt-1 text-xs text-muted-foreground">
                    PDF, DOCX, PPTX, XLSX, ZIP, imagen…
                  </span>
                  <input
                    id="file-input"
                    type="file"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                </label>
                {form.formState.errors.root && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.root.message}
                  </p>
                )}
              </div>
            ) : (
              <FormField
                control={form.control}
                name="url_externa"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-1.5">
                      <FormLabel>URL externa</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            aria-label="Ver sitios permitidos"
                            className="text-muted-foreground transition hover:text-foreground"
                          >
                            <HelpCircle className="h-4 w-4" />
                          </button>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="w-80 p-0">
                          <div className="border-b border-border px-4 py-3">
                            <p className="text-sm font-medium">Sitios permitidos</p>
                            <p className="text-xs text-muted-foreground">
                              Solo se aceptan enlaces de estos dominios.
                            </p>
                          </div>
                          <ScrollArea className="h-64">
                            <div className="space-y-3 px-4 py-3">
                              {ALLOWED_DOMAIN_GROUPS.map((g) => (
                                <div key={g.label}>
                                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                    {g.label}
                                  </p>
                                  <div className="flex flex-wrap gap-1">
                                    {g.domains.map((d) => (
                                      <Badge key={d} variant="secondary" className="font-normal">
                                        {d}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </PopoverContent>
                      </Popover>
                    </div>

                    <FormControl>
                      <Input placeholder="https://ejemplo.com/recurso" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="titulo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Resumen final de Algoritmos" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="autor"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Autor</FormLabel>
                  <FormControl>
                    <Input placeholder="Nombre del autor" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="descripcion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={4}
                      placeholder="Breve descripción del contenido…"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="tipo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo</FormLabel>
                    <Select
                      onValueChange={(v) => field.onChange(Number(v))}
                      value={field.value ? String(field.value) : undefined}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccioná" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {RESOURCE_TYPES.map((t, i) => (
                          <SelectItem key={t} value={String(i + 1)}>
                            {RESOURCE_TYPE_LABEL[t]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="materia_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Materia</FormLabel>
                    <Select
                      onValueChange={(v) => field.onChange(Number(v))}
                      value={field.value ? String(field.value) : undefined}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccioná" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {mockMaterias.map((m) => (
                          <SelectItem key={m.id} value={String(m.id)}>
                            {m.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="año_academico"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Año académico</FormLabel>
                    <FormControl>
                      <Input placeholder="2025" maxLength={4} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label>Tags</Label>
              <div className="flex gap-2">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="Agregá una etiqueta y presioná Enter"
                />
                <Button type="button" variant="outline" onClick={addTag}>
                  Añadir
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tags.map((t) => (
                    <Badge key={t} variant="secondary" className="gap-1">
                      {t}
                      <button
                        type="button"
                        onClick={() => removeTag(t)}
                        className="ml-0.5 rounded-full hover:bg-muted"
                        aria-label={`Quitar ${t}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={onCancel}>
                Cancelar
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? submittingLabel : submitLabel}
              </Button>
            </div>
          </form>
        </Form>
      </Card>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar publicación</AlertDialogTitle>
            <AlertDialogDescription>
              Revisá los datos antes de continuar. Una vez confirmado, el recurso
              se enviará.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {pendingValues && (
            <div className="space-y-1.5 rounded-md border border-border bg-muted/30 p-3 text-sm">
              <div><span className="text-muted-foreground">Título: </span><span className="font-medium">{pendingValues.titulo}</span></div>
              <div><span className="text-muted-foreground">Autor: </span>{pendingValues.autor}</div>
              <div>
                <span className="text-muted-foreground">Tipo: </span>
                {RESOURCE_TYPE_LABEL[RESOURCE_TYPES[(pendingValues.tipo ?? 1) - 1]] ?? "—"}
              </div>
              <div>
                <span className="text-muted-foreground">Materia: </span>
                {mockMaterias.find((m) => m.id === pendingValues.materia_id)?.nombre ?? "—"}
              </div>
              <div><span className="text-muted-foreground">Año: </span>{pendingValues.año_academico}</div>
              {pendingValues.mode === "file" ? (
                <div>
                  <span className="text-muted-foreground">Archivo: </span>
                  {file?.name ?? "(sin cambios)"}
                </div>
              ) : (
                <div className="break-all">
                  <span className="text-muted-foreground">URL: </span>
                  {pendingValues.url_externa}
                </div>
              )}
              {tags.length > 0 && (
                <div>
                  <span className="text-muted-foreground">Tags: </span>
                  {tags.join(", ")}
                </div>
              )}
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Revisar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmSubmit} disabled={submitting}>
              {submitting ? submittingLabel : "Confirmar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

