import { User } from 'lucide-react';
import { initials } from '../utils/format';

export default function Avatar({ user, size = 'md' }) {
  return (
    <span className={`avatar avatar-${size}`}>
      {user?.avatar ? (
        <img src={user.avatar} alt={`Аватар: ${user.fullName}`} />
      ) : user?.fullName ? (
        <b>{initials(user.fullName)}</b>
      ) : (
        <User size={18} />
      )}
    </span>
  );
}
