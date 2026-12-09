import { useState } from 'react';
import { Menu, X } from 'lucide-react';

/** Sidebar card: always open on desktop, collapses behind a burger button on mobile. */
export default function SidePanel({ title, header, children, className = '' }) {
  const [open, setOpen] = useState(false);
  return (
    <aside className={`card sidebar ${open ? 'is-open' : ''} ${className}`}>
      <button
        type="button"
        className="sidebar-toggle"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
        <span>{title}</span>
      </button>
      <div
        className="sidebar-body"
        onClick={(e) => e.target.closest('button, a') && setOpen(false)}
      >
        {header}
        {children}
      </div>
    </aside>
  );
}
