import { useEffect, useState } from "react";
import { Plus, Users } from "lucide-react";
import { groupsApi } from "../services/groups";
import GroupCard from "../components/Groups/GroupCard";
import CreateGroupModal from "../components/Groups/CreateGroupModal";
import { SkeletonCard } from "../components/UI/Skeleton";
import EmptyState from "../components/UI/EmptyState";

export default function Groups() {
  const [groups, setGroups] = useState(null);
  const [showCreate, setShowCreate] = useState(false);

  function load() {
    groupsApi.list().then(({ data }) => setGroups(data.groups));
  }

  useEffect(load, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white">Groups</h1>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={18} /> New Group
        </button>
      </div>

      {!groups ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : groups.length === 0 ? (
        <EmptyState
          icon={Users}
          title="You haven't created any groups yet."
          description="Create a group to start splitting expenses with friends, roommates, or on a trip."
          action={<button className="btn-primary" onClick={() => setShowCreate(true)}><Plus size={18}/>Create your first group</button>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((g) => <GroupCard key={g.id} group={g} />)}
        </div>
      )}

      <CreateGroupModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={() => { setShowCreate(false); load(); }}
      />
    </div>
  );
}
