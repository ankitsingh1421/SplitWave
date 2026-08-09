import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { Users } from "lucide-react";
import { invitationsApi } from "../services/groups";
import { getErrorMessage } from "../services/api";
import { useAuthStore } from "../context/authStore";
import Logo from "../components/UI/Logo";
import Button from "../components/UI/Button";

export default function InvitePage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [invitation, setInvitation] = useState(null);
  const [error, setError] = useState(null);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    invitationsApi
      .get(token)
      .then(({ data }) => setInvitation(data.invitation))
      .catch((err) => setError(getErrorMessage(err)));
  }, [token]);

  async function handleJoin() {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: { pathname: `/invite/${token}` } } });
      return;
    }
    setJoining(true);
    try {
      const { data } = await invitationsApi.accept(token);
      toast.success("Joined group successfully.");
      navigate(`/groups/${data.groupId}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
      setJoining(false);
    }
  }

  async function handleDecline() {
    await invitationsApi.decline(token).catch(() => {});
    navigate("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-light dark:bg-surface-dark p-6">
      <div className="w-full max-w-sm text-center">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <div className="card p-7">
          {error ? (
            <>
              <p className="text-negative font-medium">{error}</p>
              <Link to="/dashboard" className="mt-5 inline-block text-sm font-medium text-brand-500">Go to dashboard</Link>
            </>
          ) : !invitation ? (
            <p className="text-sm text-gray-400">Loading invitation…</p>
          ) : (
            <>
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-500">
                <Users size={26} />
              </div>
              <h2 className="font-display text-lg font-semibold">
                You've been invited to join {invitation.group.name}
              </h2>
              <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
                {invitation.group.memberCount} members already in this group.
              </p>
              <div className="mt-6 flex gap-3">
                <Button variant="secondary" className="flex-1" onClick={handleDecline}>Decline</Button>
                <Button className="flex-1" loading={joining} onClick={handleJoin}>Join Group</Button>
              </div>
              {!isAuthenticated && (
                <p className="mt-4 text-xs text-gray-400">You'll be asked to sign in or create an account first.</p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
