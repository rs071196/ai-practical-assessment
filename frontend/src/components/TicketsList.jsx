import {
  formatStatusLabel,
  getStatusBadgeClasses,
  TICKET_STATUSES,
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

export default function TicketsList({
  tickets,
  selectedTicketId,
  search,
  statusFilter,
  isLoading,
  onSearchChange,
  onStatusFilterChange,
  onSelectTicket,
}) {
  return (
    <section className="flex min-h-[640px] flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="border-b border-slate-200 p-6">
        <h2 className="text-xl font-bold text-slate-900">Tickets List</h2>
        <p className="mt-1 text-sm text-slate-500">
          Search and filter tickets, then click one to view details.
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_220px]">
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by keyword..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
          <select
            value={statusFilter}
            onChange={(event) => onStatusFilterChange(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {TICKET_STATUSES.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-16 text-sm text-slate-500">
            <div className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
            Loading tickets...
          </div>
        ) : tickets.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center text-sm text-slate-500">
            No tickets match your current search or filter.
          </div>
        ) : (
          <ul className="space-y-3">
            {tickets.map((ticket) => {
              const isSelected = ticket.id === selectedTicketId;

              return (
                <li key={ticket.id}>
                  <button
                    type="button"
                    onClick={() => onSelectTicket(ticket)}
                    className={`w-full rounded-xl border p-4 text-left transition ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <h3 className="font-semibold text-slate-900">{ticket.title}</h3>
                      <StatusBadge status={ticket.status} />
                    </div>
                    <p className="line-clamp-2 text-sm text-slate-600">{ticket.description}</p>
                    <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
                      <span>#{ticket.id}</span>
                      <span>{formatStatusLabel(ticket.priority)} priority</span>
                      <span>{new Date(ticket.created_at).toLocaleString()}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
