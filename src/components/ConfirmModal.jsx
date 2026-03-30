"use client";


export default function ConfirmModal({
  open,
  title = "Are you sure?",
  description = "This action cannot be undone.",
  onCancel,
  onConfirm,
  loading = false,
  confirmText = "Delete",
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">

      <div className="bg-white rounded-r24 p-s32 w-full max-w-md space-y-s16 shadow-xl animate-in fade-in zoom-in duration-200">

        {/* TITLE */}
        <h2 className="heading-h5 text-main">
          {title}
        </h2>

        {/* DESCRIPTION */}
        <p className="body-default text-secondary">
          {description}
        </p>

        {/* ACTIONS */}
        <div className="flex justify-end gap-s16 pt-s8">

          {/* CANCEL */}
          <button
            onClick={onCancel}
            className="px-s16 py-s8 rounded-r16 border border-secondary-main hover:bg-secondary-light transition"
          >
            Cancel
          </button>

          {/* CONFIRM */}
          <button
            onClick={onConfirm}
            className="px-s16 py-s8 rounded-r16 bg-red-500 text-white hover:bg-red-600 transition flex items-center gap-s8"
          >
          Delete
          </button>

        </div>
      </div>
    </div>
  );
}