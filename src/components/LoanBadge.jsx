import { dueLabel, dueTone } from '../utils/format';

export default function LoanBadge({ dueAt }) {
  return <span className={`due due-${dueTone(dueAt)}`}>{dueLabel(dueAt)}</span>;
}
