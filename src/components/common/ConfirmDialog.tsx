"use client";

import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import React from "react";

export type ConfirmDialogVariant = "default" | "danger";

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message?: string;
  cancelText?: string;
  confirmText?: string;
  variant?: ConfirmDialogVariant;
  onCancel: () => void;
  onConfirm: () => void;
  isConfirmLoading?: boolean;
}

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  cancelText = "Cancel",
  confirmText = "Confirm",
  variant = "default",
  onCancel,
  onConfirm,
  isConfirmLoading = false,
}: ConfirmDialogProps) {
  const confirmButtonClassName =
    variant === "danger"
      ? "bg-error-500 text-white shadow-theme-xs hover:bg-error-600 disabled:bg-error-200"
      : "";

  const handleClose = () => {
    if (isConfirmLoading) {
      return;
    }

    onCancel();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      blurBackdrop={false}
      className="max-w-[480px] p-6 lg:p-8"
    >
      <div>
        <h4 className="pr-10 text-lg font-semibold text-gray-800 dark:text-white/90">
          {title}
        </h4>

        {message && (
          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
            {message}
          </p>
        )}

        <div className="mt-6 flex items-center justify-between gap-3">
          <Button
            size="sm"
            variant="outline"
            onClick={handleClose}
            disabled={isConfirmLoading}
          >
            {cancelText}
          </Button>
          <Button
            size="sm"
            onClick={onConfirm}
            disabled={isConfirmLoading}
            className={confirmButtonClassName}
          >
            {isConfirmLoading ? "Please wait..." : confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
