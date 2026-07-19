import { useCallback, useEffect, useState } from 'react';
import CreateTicketForm from './components/CreateTicketForm';
import ErrorToast from './components/ErrorToast';
import TicketDetailView from './components/TicketDetailView';
import TicketsList from './components/TicketsList';
import {
  ApiError,
  addComment,
  createTicket,
  fetchTicketComments,
  fetchTickets,
  updateTicketStatus,
} from './services/api';

const DEFAULT_CUSTOMER_ID = 4;
const DEFAULT_AGENT_ID = 2;

function App() {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoadingTickets, setIsLoadingTickets] = useState(true);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [isCreatingTicket, setIsCreatingTicket] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [errorToast, setErrorToast] = useState(null);

  const showError = useCallback((err) => {
    if (err instanceof ApiError) {
      setErrorToast({
        message: err.message,
        status: err.status,
        body: err.body,
      });
      return;
    }

    setErrorToast({
      message: err.message || 'Something went wrong.',
      status: 500,
      body: null,
    });
  }, []);

  const loadTickets = useCallback(async (filters = {}) => {
    setIsLoadingTickets(true);

    try {
      const data = await fetchTickets(filters);
      setTickets(data);
      setSelectedTicket((current) => {
        if (!current) {
          return null;
        }

        return data.find((ticket) => ticket.id === current.id) || current;
      });
    } catch (err) {
      showError(err);
    } finally {
      setIsLoadingTickets(false);
    }
  }, [showError]);

  const loadComments = useCallback(async (ticketId) => {
    setIsLoadingComments(true);

    try {
      const data = await fetchTicketComments(ticketId);
      setComments(data);
    } catch (err) {
      setComments([]);
      showError(err);
    } finally {
      setIsLoadingComments(false);
    }
  }, [showError]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadTickets({ keyword: search, status: statusFilter || undefined });
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [loadTickets, search, statusFilter]);

  const handleSelectTicket = async (ticket) => {
    setSelectedTicket(ticket);
    setErrorToast(null);
    await loadComments(ticket.id);
  };

  const handleCloseDetails = () => {
    setSelectedTicket(null);
    setComments([]);
  };

  const handleCreateTicket = async (ticketInput) => {
    setIsCreatingTicket(true);
    setErrorToast(null);

    try {
      await createTicket({
        ...ticketInput,
        created_by: DEFAULT_CUSTOMER_ID,
      });

      await loadTickets({ keyword: search, status: statusFilter || undefined });
    } catch (err) {
      showError(err);
    } finally {
      setIsCreatingTicket(false);
    }
  };

  const handleStatusChange = async (nextStatus) => {
    if (!selectedTicket) {
      return;
    }

    setIsUpdatingStatus(true);
    setErrorToast(null);

    try {
      const updatedTicket = await updateTicketStatus(selectedTicket.id, nextStatus);
      setSelectedTicket(updatedTicket);
      setTickets((current) =>
        current.map((ticket) => (ticket.id === updatedTicket.id ? updatedTicket : ticket))
      );
    } catch (err) {
      showError(err);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleAddComment = async (message) => {
    if (!selectedTicket) {
      return;
    }

    setIsSubmittingComment(true);
    setErrorToast(null);

    try {
      const newComment = await addComment(selectedTicket.id, {
        message,
        created_by: DEFAULT_AGENT_ID,
      });

      setComments((current) => [...current, newComment]);
    } catch (err) {
      showError(err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <ErrorToast error={errorToast} onDismiss={() => setErrorToast(null)} />

      <div className="mx-auto max-w-7xl px-4 py-8">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
            Support Desk
          </p>
          <h1 className="text-3xl font-bold text-slate-900">Ticket Management Dashboard</h1>
        </header>

        <div className="grid gap-6 lg:grid-cols-2">
          <CreateTicketForm isSubmitting={isCreatingTicket} onSubmit={handleCreateTicket} />
          <TicketsList
            tickets={tickets}
            selectedTicketId={selectedTicket?.id}
            search={search}
            statusFilter={statusFilter}
            isLoading={isLoadingTickets}
            onSearchChange={setSearch}
            onStatusFilterChange={setStatusFilter}
            onSelectTicket={handleSelectTicket}
          />
        </div>
      </div>

      {selectedTicket && (
        <TicketDetailView
          ticket={selectedTicket}
          comments={comments}
          isLoading={isLoadingComments}
          isSubmittingComment={isSubmittingComment}
          isUpdatingStatus={isUpdatingStatus}
          onClose={handleCloseDetails}
          onStatusChange={handleStatusChange}
          onAddComment={handleAddComment}
        />
      )}
    </div>
  );
}

export default App;
