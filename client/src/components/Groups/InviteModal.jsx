import { useState } from "react";
import { Copy, Check, Mail } from "lucide-react";
import { toast } from "sonner";
import Modal from "../UI/Modal";
import Button from "../UI/Button";
import Input from "../UI/Input";
import { groupsApi } from "../../services/groups";
import { getErrorMessage } from "../../services/api";

export default function InviteModal({ open, onClose, groupId }) {
  const [email, setEmail] = useState("");
  const [inviteUrl, setInviteUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  async function generateLink(e) {
    e?.preventDefault();
    setLoading(true);
    try {
      const { data } = await groupsApi.invite(groupId, email || undefined);
      setInviteUrl(data.inviteUrl);
      if (email) toast.success("Invitation created — link ready to share.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <Modal open={open} onClose={onClose} title="Invite members">
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        Share a link, or send an invite by email.
      </p>

      <form onSubmit={generateLink} className="flex gap-2 mb-4">
        <Input
          placeholder="friend@example.com (optional)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" loading={loading}>
          <Mail size={16} /> {email ? "Email invite" : "Get link"}
        </Button>
      </form>

      {inviteUrl && (
        <div className="flex items-center gap-2 rounded-xl border border-surface-lightBorder dark:border-surface-darkBorder bg-gray-50 dark:bg-white/5 px-3 py-2.5">
          <span className="flex-1 truncate text-sm text-gray-600 dark:text-gray-300">{inviteUrl}</span>
          <button onClick={copyLink} className="shrink-0 text-brand-500 hover:text-brand-600">
            {copied ? <Check size={18} /> : <Copy size={18} />}
          </button>
        </div>
      )}
    </Modal>
  );
}
