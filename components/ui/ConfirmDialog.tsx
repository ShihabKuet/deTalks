// components/ui/ConfirmDialog.tsx
"use client";

import { Modal } from "./Modal";
import { Button } from "./Button";
import { AlertTriangleIcon } from "lucide-react";

interface Props {
  open:          boolean;
  onClose:       () => void;
  onConfirm:     () => void | Promise<void>;
  title?:        string;
  description?:  string;
  confirmLabel?: string;
  cancelLabel?:  string;
  variant?:      "danger" | "warning";
  loading?:      boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title       = "Are you sure?",
  description = "This action cannot be undone.",
  confirmLabel= "Confirm",
  cancelLabel = "Cancel",
  variant     = "danger",
  loading,
}: Props) {
  return (
    <Modal open={open} onClose={onClose} size="sm">
      <div className="text-center">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${
          variant === "danger"
            ? "bg-red-50 dark:bg-red-950"
            : "bg-amber-50 dark:bg-amber-950"
        }`}>
          <AlertTriangleIcon className={`w-6 h-6 ${
            variant === "danger"
              ? "text-red-500"
              : "text-amber-500"
          }`} />
        </div>

        <h2 className="text-base font-semibold text-gray-900 dark:text-zinc-50 mb-2">
          {title}
        </h2>

        {description && (
          <p className="text-sm text-gray-500 dark:text-zinc-400 mb-6 leading-relaxed">
            {description}
          </p>
        )}

        <div className="flex items-center gap-3 justify-center">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={variant === "danger" ? "danger" : "primary"}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
