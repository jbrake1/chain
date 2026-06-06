import * as React from "react";
import { Loader2, Paperclip, UploadCloud, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { STORAGE_BUCKET, isSupabaseConfigured, supabase } from "@/lib/supabase";

/**
 * Shared upload component — the ONE uploader used by Tasks, Equipment, Business
 * Development, Observations, SOPs and profile avatars. Everything writes to the
 * single shared Storage bucket (`uploads`) under a per-surface path convention:
 *
 *   tasks/{id}/…  equipment/{id}/…  business_dev/{id}/…  avatars/{steward_id}/…
 *
 * Returns the public/object paths via `onUploaded`. Surfaces loading + error
 * states; never fails silently.
 */

export interface FileUploaderProps {
  /** Path prefix within the shared bucket, e.g. `avatars` or `tasks`. */
  folder: string;
  /** Entity id appended to the path, e.g. a task id or steward id. */
  entityId?: string;
  /** Called with the uploaded object paths after a successful upload. */
  onUploaded?: (paths: string[]) => void;
  accept?: string;
  multiple?: boolean;
  label?: string;
  className?: string;
}

type UploadState =
  | { kind: "idle" }
  | { kind: "uploading" }
  | { kind: "error"; message: string }
  | { kind: "done"; paths: string[] };

export function FileUploader({
  folder,
  entityId,
  onUploaded,
  accept,
  multiple = false,
  label = "Upload files",
  className,
}: FileUploaderProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [state, setState] = React.useState<UploadState>({ kind: "idle" });

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;

    if (!isSupabaseConfigured) {
      setState({
        kind: "error",
        message: "Storage is not configured yet. Add your Supabase keys to .env.",
      });
      return;
    }

    setState({ kind: "uploading" });
    const files = Array.from(fileList);
    const basePath = [folder, entityId].filter(Boolean).join("/");

    try {
      const paths: string[] = [];
      for (const file of files) {
        const safeName = file.name.replace(/[^\w.-]+/g, "_");
        const objectPath = `${basePath}/${crypto.randomUUID()}-${safeName}`;
        const { error } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(objectPath, file, { upsert: false });
        if (error) throw error;
        paths.push(objectPath);
      }
      setState({ kind: "done", paths });
      onUploaded?.(paths);
    } catch (err) {
      setState({
        kind: "error",
        message: err instanceof Error ? err.message : "Upload failed.",
      });
    }
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        onChange={(e) => void handleFiles(e.target.files)}
      />

      <Button
        type="button"
        variant="outline"
        onClick={() => inputRef.current?.click()}
        disabled={state.kind === "uploading"}
        aria-busy={state.kind === "uploading"}
      >
        {state.kind === "uploading" ? (
          <Loader2 className="animate-spin" aria-hidden />
        ) : (
          <UploadCloud aria-hidden />
        )}
        {state.kind === "uploading" ? "Uploading…" : label}
      </Button>

      {state.kind === "error" && (
        <p
          role="alert"
          className="flex items-start gap-1.5 text-sm text-destructive"
        >
          <X className="mt-0.5 size-4 shrink-0" aria-hidden />
          {state.message}
        </p>
      )}

      {state.kind === "done" && (
        <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
          {state.paths.map((path) => (
            <li key={path} className="flex items-center gap-1.5">
              <Paperclip className="size-4 shrink-0" aria-hidden />
              <span className="truncate">{path.split("/").pop()}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
