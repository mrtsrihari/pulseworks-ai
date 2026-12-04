import { priorityLabel, statusLabel } from '../utils/format';

export const StatusBadge = ({ status }) => <span className={`badge status-${status}`}>{statusLabel(status)}</span>;

export const PriorityBadge = ({ priority }) => (
  <span className={`badge priority-${priority}`}>{priorityLabel(priority)}</span>
);
