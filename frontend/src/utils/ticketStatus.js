export const TICKET_STATUSES = [
  { value: '', label: 'All Statuses' },
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const ALLOWED_STATUS_TRANSITIONS = {
  open: ['in_progress', 'cancelled'],
  in_progress: ['resolved', 'cancelled'],
  resolved: ['closed'],
};

export function formatStatusLabel(status) {
  return status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function getStatusBadgeClasses(status) {
  switch (status) {
    case 'open':
      return 'bg-blue-100 text-blue-800 ring-blue-200';
    case 'in_progress':
      return 'bg-purple-100 text-purple-800 ring-purple-200';
    case 'resolved':
      return 'bg-green-100 text-green-800 ring-green-200';
    case 'closed':
    case 'cancelled':
      return 'bg-gray-100 text-gray-800 ring-gray-200';
    default:
      return 'bg-gray-100 text-gray-800 ring-gray-200';
  }
}

export function getAllowedNextStatuses(currentStatus) {
  return ALLOWED_STATUS_TRANSITIONS[currentStatus] || [];
}
