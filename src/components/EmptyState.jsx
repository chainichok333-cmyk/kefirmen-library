import { Inbox } from 'lucide-react';

export default function EmptyState({ text, children }) {
  return (
    <div className="empty">
      <Inbox size={36} strokeWidth={1.4} />
      <p>{text}</p>
      {children}
    </div>
  );
}
