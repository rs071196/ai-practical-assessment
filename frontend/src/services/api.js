const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/tickets';

export class ApiError extends Error {
  constructor(message, { status, body } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof body.error === 'string'
        ? body.error
        : body.error?.message || `Request failed with status ${response.status}`;

    throw new ApiError(message, { status: response.status, body });
  }

  return body;
}

function buildQueryString({ keyword, status } = {}) {
  const params = new URLSearchParams();

  if (keyword?.trim()) {
    params.set('keyword', keyword.trim());
  }

  if (status) {
    params.set('status', status);
  }

  const query = params.toString();
  return query ? `?${query}` : '';
}

export function fetchTickets(filters = {}) {
  return request(`${API_BASE}${buildQueryString(filters)}`);
}

export function createTicket(ticket) {
  return request(API_BASE, {
    method: 'POST',
    body: JSON.stringify(ticket),
  });
}

export function updateTicketStatus(ticketId, status) {
  return request(`${API_BASE}/${ticketId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function fetchTicketComments(ticketId) {
  return request(`${API_BASE}/${ticketId}/comments`);
}

export function addComment(ticketId, comment) {
  return request(`${API_BASE}/${ticketId}/comments`, {
    method: 'POST',
    body: JSON.stringify(comment),
  });
}
