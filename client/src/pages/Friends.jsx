import { useEffect, useState } from "react";
import { toast } from "sonner";
import { UserPlus, Users, Search, Check, X } from "lucide-react";
import { friendsApi, groupsApi } from "../services/groups";
import { getErrorMessage } from "../services/api";
import Avatar from "../components/UI/Avatar";
import Button from "../components/UI/Button";
import Input from "../components/UI/Input";
import Modal from "../components/UI/Modal";
import EmptyState from "../components/UI/EmptyState";
import { formatCurrency } from "../utils/money";

export default function Friends() {
  const [friends, setFriends] = useState(null);
  const [requests, setRequests] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [selected, setSelected] = useState(null);

  function load() {
    friendsApi.list().then(({ data }) => setFriends(data.friends));
    friendsApi.requests().then(({ data }) => setRequests(data));
  }
  useEffect(load, []);

  async function respond(id, accept) {
    try {
      await friendsApi.respond(id, accept);
      toast.success(accept ? "Friend request accepted." : "Friend request declined.");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Friends</h1>
        <Button onClick={() => setShowAdd(true)}><UserPlus size={18} /> Add Friend</Button>
      </div>

      {requests?.incoming?.length > 0 && (
        <div className="card divide-y divide-surface-lightBorder dark:divide-surface-darkBorder">
          <div className="px-5 py-3 text-sm font-semibold text-gray-500">Friend requests</div>
          {requests.incoming.map((r) => (
            <div key={r._id} className="flex items-center gap-3 px-5 py-3">
              <Avatar name={r.requester.name} src={r.requester.avatar} size={36} />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{r.requester.name}</p>
                <p className="text-xs text-gray-400 truncate">{r.requester.email}</p>
              </div>
              <button onClick={() => respond(r._id, true)} className="rounded-full bg-positive/10 p-2 text-positive"><Check size={16}/></button>
              <button onClick={() => respond(r._id, false)} className="rounded-full bg-negative/10 p-2 text-negative"><X size={16}/></button>
            </div>
          ))}
        </div>
      )}

      {!friends ? (
        <div className="text-sm text-gray-400">Loading…</div>
      ) : friends.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Add friends to start splitting expenses."
          description="Search by name or email to send a friend request."
          action={<Button onClick={() => setShowAdd(true)}><UserPlus size={18}/>Add Friend</Button>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {friends.map((f) => (
            <button
              key={f._id}
              onClick={() => setSelected(f)}
              className="card p-4 flex items-center gap-3 text-left hover:-translate-y-0.5 hover:shadow-soft transition"
            >
              <Avatar name={f.name} src={f.avatar} size={40} />
              <div className="min-w-0">
                <p className="font-medium truncate">{f.name}</p>
                <p className="text-xs text-gray-400 truncate">{f.email}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <AddFriendModal open={showAdd} onClose={() => setShowAdd(false)} onSent={load} />
      {selected && <FriendProfileModal friend={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function AddFriendModal({ open, onClose, onSent }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) { setResults([]); return; }
    setSearching(true);
    const t = setTimeout(() => {
      groupsApi.searchUsers(query).then(({ data }) => setResults(data.users)).finally(() => setSearching(false));
    }, 350);
    return () => clearTimeout(t);
  }, [query]);

  async function sendRequest(userId) {
    try {
      await friendsApi.send(userId);
      toast.success("Friend request sent.");
      onSent?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add a friend">
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <Input placeholder="Search by name or email" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
      </div>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {searching && <p className="text-sm text-gray-400 px-1">Searching…</p>}
        {!searching && query.trim().length >= 2 && results.length === 0 && (
          <p className="text-sm text-gray-400 px-1">No users found.</p>
        )}
        {results.map((u) => (
          <div key={u._id} className="flex items-center gap-3 px-1 py-2">
            <Avatar name={u.name} src={u.avatar} size={34} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{u.name}</p>
              <p className="text-xs text-gray-400 truncate">{u.email}</p>
            </div>
            <Button variant="secondary" onClick={() => sendRequest(u._id)}>Add</Button>
          </div>
        ))}
      </div>
    </Modal>
  );
}

function FriendProfileModal({ friend, onClose }) {
  const [profile, setProfile] = useState(null);
  useEffect(() => {
    friendsApi.profile(friend._id).then(({ data }) => setProfile(data));
  }, [friend]);

  return (
    <Modal open onClose={onClose} title={friend.name}>
      <div className="flex items-center gap-3 mb-5">
        <Avatar name={friend.name} src={friend.avatar} size={48} />
        <div>
          <p className="font-semibold">{friend.name}</p>
          <p className="text-sm text-gray-400">{friend.email}</p>
        </div>
      </div>
      {!profile ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="rounded-xl bg-gray-50 dark:bg-white/5 p-3.5">
              <p className="text-xs text-gray-400">They owe you</p>
              <p className="text-lg font-bold text-positive">{formatCurrency(profile.totalOwed, "INR")}</p>
            </div>
            <div className="rounded-xl bg-gray-50 dark:bg-white/5 p-3.5">
              <p className="text-xs text-gray-400">You owe them</p>
              <p className="text-lg font-bold text-negative">{formatCurrency(profile.totalOwing, "INR")}</p>
            </div>
          </div>
          <p className="text-xs font-medium text-gray-400 mb-2">Groups together</p>
          <div className="space-y-1.5">
            {profile.sharedGroups.length === 0 ? (
              <p className="text-sm text-gray-400">No shared groups yet.</p>
            ) : (
              profile.sharedGroups.map((g) => (
                <div key={g.id} className="rounded-lg bg-gray-50 dark:bg-white/5 px-3 py-2 text-sm">{g.name}</div>
              ))
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
