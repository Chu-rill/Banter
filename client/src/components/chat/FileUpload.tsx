"use client";

import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { uploadApi } from "@/lib/api";
import { cn, formatFileSize } from "@/lib/utils";

interface FileUploadProps {
  onFileUploaded: (file: {
    url: string;
    name: string;
    size: number;
    type: string;
  }) => void;
  onClose: () => void;
}

export default function FileUpload({
  onFileUploaded,
  onClose,
}: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0]);
      setError("");
    }
  };

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    multiple: false,
    noClick: true,
    noKeyboard: true,
  });

  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);

    try {
      const uploadedFile = await uploadApi.uploadFile(selectedFile);

      onFileUploaded(uploadedFile);
      onClose();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      console.error("Upload error:", err);
      setError(error.response?.data?.message || "Couldn't upload the file. Try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Send a file"
      description="Photos, videos, voice notes or documents"
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleUpload} disabled={!selectedFile || uploading}>
            {uploading ? "Sending…" : "Send file"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error && (
          <p role="alert" className="rounded-lg border border-destructive/50 p-2.5 text-sm text-destructive">
            {error}. Try again, or pick a smaller file.
          </p>
        )}

        <div
          {...getRootProps()}
          className={cn(
            "rounded-xl border-2 border-dashed p-8 text-center transition-colors",
            isDragActive ? "border-ring bg-accent" : "border-border"
          )}
        >
          <input {...getInputProps()} />
          <Upload className="mx-auto mb-3 size-9 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">
            {isDragActive ? "Drop it here" : "Drag a file here, or"}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={open} className="mt-3">
            Choose a file
          </Button>
        </div>

        {selectedFile && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
            <p className="min-w-0 truncate text-sm font-semibold">{selectedFile.name}</p>
            <p className="shrink-0 text-xs tabular-nums text-muted-foreground">
              {formatFileSize(selectedFile.size)}
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
