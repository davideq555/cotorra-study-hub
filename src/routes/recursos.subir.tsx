import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileUp, Link2, Upload, X } from "lucide-react";
import { toast } from "sonner";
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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAuth } from "@/lib/auth/AuthContext";
import { resources } from "@/lib/api/endpoints/resources";
import {
  RESOURCE_TYPES,
  RESOURCE_TYPE_LABEL,
} from "@/lib/api/types";
import { mockMaterias } from "@/lib/api/mocks";

export const Route = createFileRoute("/recursos/subir")({
  head: () => ({
    meta: [
      { title: "Subir recurso · Cotorra" },
      {
        name: "description",
        content: "Compartí apuntes, exámenes y enlaces con la comunidad.",
      },
    ],
  }),
  component: UploadPage,
});

const baseSchema = {
  titulo: z.string().trim().min(3, "Mínimo 3 caracteres").max(150),
  autor: z.string().trim().min(2, "Requerido").max(120),
  descripcion: z.string().trim().min(10, "Contá un poco más").max(1000),
  tipo: z.coerce.number().int().min(1, "Elegí un tipo"),
  materia_id: z.coerce.number().int().min(1, "Elegí una materia"),
  año_academico: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "Año en formato AAAA"),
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
type FormValues = z.infer<typeof schema>;

function UploadPage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"file" | "link">("file");
  const [file, setFile] = useState<File | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      mode: "file",
      titulo: "",
      autor: user?.fullName ?? "",
      descripcion: "",
      url_externa: "",
      año_academico: String(new Date().getFullYear()),
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold">Iniciá sesión</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Necesitás una cuenta para subir recursos.
        </p>
        <Button className="mt-4" onClick={() => navigate({ to: "/login" })}>
          Ingresar
        </Button>
      </div>
    );
  }

  const switchMode = (m: "file" | "link") => {
    setMode(m);
    form.setValue("mode", m);
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (!t) return;
    if (tags.includes(t)) return;
    if (tags.length >= 8) return;
    setTags([...tags, t]);
    setTagInput("");
  };

  const removeTag = (t: string) => setTags(tags.filter((x) => x !== t));

  const onSubmit = async (values: FormValues) => {
    if (values.mode === "file" && !file) {
      toast.error("Adjuntá un archivo");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        titulo: values.titulo,
        url_externa: values.mode === "link" ? values.url_externa ?? "" : "",
        autor: values.autor,
        descripcion: values.descripcion,
        tipo: values.tipo,
        materia_id: values.materia_id,
        año_academico: values.año_academico,
        tags,
      };
      await resources.create(payload, values.mode === "file" ? file : null);
      toast.success("Recurso publicado");
      navigate({ to: "/recursos" });
    } catch (e) {
      toast.error("No se pudo publicar el recurso");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">
          Subir un recurso
        </h1>
        <p className="text-sm text-muted-foreground">
          Compartí material con la comunidad. Podés subir un archivo o un enlace
          externo.
        </p>
      </div>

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

      <Card className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            {mode === "file" ? (
              <div className="space-y-2">
                <Label>Archivo</Label>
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
              </div>
            ) : (
              <FormField
                control={form.control}
                name="url_externa"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL externa</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://ejemplo.com/recurso"
                        {...field}
                      />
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
              <Button
                type="button"
                variant="ghost"
                onClick={() => navigate({ to: "/recursos" })}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Publicando…" : "Publicar recurso"}
              </Button>
            </div>
          </form>
        </Form>
      </Card>
    </div>
  );
}
