import { useState } from 'react';
import {
  formatStatusLabel,
  getAllowedNextStatuses,
  getStatusBadgeClasses,
} from '../utils/ticketStatus';

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${getStatusBadgeClasses(status)}`}
    >
      {formatStatusLabel(status)}
    </span>
  );
}

export default function TicketDetailView({
  ticket,
  comments,
  isLoading,
  isSubmittingComment,
  isUpdatingStatus,
  onClose,
  onStatusChange,
  onAddComment,
}) {
  const [commentMessage, setCommentMessage] = useState('');
  const allowedStatuses = getAllowedNextStatuses(ticket.status);

  const handleCommentSubmit = async (event) => {
    event.preventDefault();

    if (!commentMessage.trim()) {
      return;
    }

    await onAddComment(commentMessage.trim());
    setCommentMessage('');
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <button
        type="button"
        aria-label="Close ticket details"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/50"
      />

      <aside className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 p-6">
          <div>
            <p className="text-sm font-medium text-slate-500">Ticket #{ticket.id}</p>
            <h2 className="text-2xl font-bold text-slate-900">{ticket.title}</h2>
            <div className="mt-3">
              <StatusBadge status={ticket.status} />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </button>
        </header>

        <div className="flex-1 overflow-y-auto">
          <section className="border-b border-slate-200 p-6">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Ticket Details
            </h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">{ticket.description}</p>

            <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-slate-500">Priority</dt>
                <dd className="font-medium text-slate-900">{formatStatusLabel(ticket.priority)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Created By</dt>
                <dd className="font-medium text-slate-900">User #{ticket.created_by}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Assigned To</dt>
                <dd className="font-medium text-slate-900">
                  {ticket.assigned_to ? `User #${ticket.assigned_to}` : 'Unassigned'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Last Updated</dt>
                <dd className="font-medium text-slate-900">
                  {new Date(ticket.updated_at).toLocaleString()}
                </dd>
              </div>
            </dl>
          </section>

          <section className="border-b border-slate-200 p-6">
            <label htmlFor="status-transition" className="text-sm font-semibold text-slate-700">
              Status Transition
            </label>
            {allowedStatuses.length > 0 ? (
              <select
                id="status-transition"
                value=""
                disabled={isUpdatingStatus}
                onChange={(event) => {
                  if (event.target.value) {
                    onStatusChange(event.target.value);
                    event.target.value = '';
                  }
                }}
                className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="">Select next status...</option>
                {allowedStatuses.map((status) => (
                  <option key={status} value={status}>
                    {formatStatusLabel(status)}
                  </option>
                ))}
              </select>
            ) : (
              <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-500">
                This ticket is in a terminal state and cannot be updated further.
              </p>
            )}
            {isUpdatingStatus && (
              <p className="mt-2 text-sm text-slate-500">Updating status...</p>
            )}
          </section>

          <section className="p-6">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Comments
            </h3>

            <div className="mt-4 space-y-3">
              {isLoading ? (
                <div className="flex items-center py-8 text-sm text-slate-500">
                  <div className="mr-3 h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
                  Loading comments...
                </div>
              ) : comments.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                  No comments yet. Be the first to respond.
                </p>
              ) : (
                comments.map((comment) => (
                  <article
                    key={comment.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="mb-2 flex items-center justify-between gap-3 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">
                        User #{comment.created_by}
                      </span>
                      <time dateTime={comment.created_at}>
                        {new Date(comment.created_at).toLocaleString()}
                      </time>
                    </div>
                    <p className="text-sm leading-6 text-slate-700">{comment.message}</p>
                  </article>
                ))
              )}
            </div>

            <form onSubmit={handleCommentSubmit} className="mt-5 space-y-3">
              <textarea
                value={commentMessage}
                onChange={(event) => setCommentMessage(event.target.value)}
                placeholder="Add a comment..."
                rows={4}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              <button
                type="submit"
                disabled={isSubmittingComment || !commentMessage.trim()}
                className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmittingComment ? 'Posting Comment...' : 'Post Comment'}
              </button>
            </form>
          </section>
        </div>
      </aside>
    </div>
  );
}
