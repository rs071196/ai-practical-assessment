export default function ErrorToast({ error, onDismiss }) {
  if (!error) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <div
        role="alert"
        aria-live="assertive"
        className="pointer-events-auto w-full max-w-2xl rounded-xl border-2 border-red-500 bg-red-500 px-5 py-4 text-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide">Action Blocked</p>
            <p className="mt-1 text-base font-semibold">{error.message}</p>
            {error.status === 400 && (
              <p className="mt-2 text-sm text-red-100">
                The requested status transition violates the ticket state machine rules.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onDismiss}
            className="rounded-md bg-white/20 px-3 py-1 text-sm font-semibold transition hover:bg-white/30"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
