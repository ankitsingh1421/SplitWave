import { useNavigate } from "react-router-dom";
import { ArrowLeft, MoreVertical, UserPlus, Settings, Trash2, Users } from "lucide-react";
import Dropdown, { DropdownItem } from "../UI/Dropdown";

export default function GroupHeader({ group, onInvite, onSettings, onDelete, onMembers }) {
  const navigate = useNavigate();

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => navigate("/groups")}
        className="rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5 transition shrink-0"
        aria-label="Back to groups"
      >
        <ArrowLeft size={20} />
      </button>

      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-500 font-display font-bold text-lg shrink-0">
        {group.name?.[0]?.toUpperCase()}
      </div>

      <div className="min-w-0 flex-1">
        <h1 className="font-display text-lg sm:text-xl font-bold text-gray-900 dark:text-white truncate">{group.name}</h1>
        <p className="text-xs text-gray-400">{group.members?.length} members</p>
      </div>

      <Dropdown
        trigger={
          <button className="rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5 transition" aria-label="More options">
            <MoreVertical size={20} />
          </button>
        }
      >
        <DropdownItem icon={UserPlus} onClick={onInvite}>Invite members</DropdownItem>
        <DropdownItem icon={Users} onClick={onMembers}>View members</DropdownItem>
        <DropdownItem icon={Settings} onClick={onSettings}>Group settings</DropdownItem>
        <DropdownItem icon={Trash2} danger onClick={onDelete}>Delete group</DropdownItem>
      </Dropdown>
    </div>
  );
}
