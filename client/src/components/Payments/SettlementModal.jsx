import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ChevronDown, Users } from "lucide-react";
import Modal from "../UI/Modal";
import Button from "../UI/Button";
import Avatar from "../UI/Avatar";
import PaymentProcessing from "../Payments/PaymentProcessing";
import PaymentSuccess from "../Payments/PaymentSuccess";
import { groupsApi } from "../../services/groups";
import { getErrorMessage } from "../../services/api";
import { formatCurrency, currencySymbol, toDecimal } from "../../utils/money";

// settlement: { from: {id,name,avatar}, to: {id,name,avatar}, amount } — the
// simplified suggestion. If null, the user is starting from "More" and picks
// payer/recipient manually.
export default function SettlementModal({ open, onClose, group, members, settlement, currentUserId, onSettled }) {
  const [step, setStep] = useState("form"); // form | processing | success
  const [showMore, setShowMore] = useState(false);
  const [payer, setPayer] = useState(settlement?.from?.id || currentUserId);
  const [recipient, setRecipient] = useState(settlement?.to?.id || "");
  const [amount, setAmount] = useState(settlement ? toDecimal(settlement.amount).toFixed(2) : "");
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!open) return;
    setStep("form");
    setShowMore(!settlement);
    setPayer(settlement?.from?.id || currentUserId);
    setRecipient(settlement?.to?.id || "");
    setAmount(settlement ? toDecimal(settlement.amount).toFixed(2) : "");
  }, [open, settlement, currentUserId]);

  const currentBalanceMinor = settlement?.amount ?? 0;
  const amountMinor = Math.round((parseFloat(amount) || 0) * 100);
  const remaining = currentBalanceMinor - amountMinor;

  async function handlePay() {
    if (!payer || !recipient || payer === recipient) {
      toast.error("Choose who is paying and who is receiving.");
      return;
    }
    if (!amount || parseFloat(amount) <= 0) {
      toast.error("Enter an amount greater than zero.");
      return;
    }

    setStep("processing");
    const minDelay = new Promise((res) => setTimeout(res, 5000));

    try {
      const [{ data }] = await Promise.all([
        groupsApi.addPayment(group.id || group._id, {
          payer,
          recipient,
          amount: parseFloat(amount),
        }),
        minDelay,
      ]);
      setResult(data.payment);
      setStep("success");
    } catch (err) {
      toast.error(getErrorMessage(err));
      setStep("form");
    }
  }

  function handleDone() {
    onSettled?.(result);
    onClose();
  }

  const payerUser = members.find((m) => m.id === payer);
  const recipientUser = members.find((m) => m.id === recipient);

  return (
    <Modal open={open} onClose={step === "processing" ? undefined : onClose} title={step === "form" ? "Settle up" : ""}>
      {step === "processing" && <PaymentProcessing />}

      {step === "success" && (
        <PaymentSuccess
          amount={amountMinor}
          currency={group.currency}
          newBalance={remaining}
          onDone={handleDone}
        />
      )}

      {step === "form" && (
        <div className="space-y-5">
          {!showMore ? (
            <div className="text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {settlement?.from?.id === currentUserId ? "You pay" : `${settlement?.from?.name} pays`}
              </p>
              <div className="mt-2 flex items-center justify-center gap-2">
                <Avatar name={settlement?.to?.name} src={settlement?.to?.avatar} size={44} />
                <span className="font-display text-lg font-semibold">{settlement?.to?.name}</span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Payer</label>
                <select className="input" value={payer} onChange={(e) => setPayer(e.target.value)}>
                  <option value="">Select</option>
                  {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Recipient</label>
                <select className="input" value={recipient} onChange={(e) => setRecipient(e.target.value)}>
                  <option value="">Select</option>
                  {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
            </div>
          )}

          <div>
            <label className="label">Amount to pay</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                {currencySymbol(group.currency)}
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                className="input pl-8 text-lg font-semibold"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            {settlement && (
              <p className="mt-1.5 text-xs text-gray-400">
                Current balance: {formatCurrency(currentBalanceMinor, group.currency)}
                {" · "}After payment: {formatCurrency(Math.max(remaining, 0), group.currency)} remaining
              </p>
            )}
          </div>

          <div className="rounded-xl border border-surface-lightBorder dark:border-surface-darkBorder px-3.5 py-2.5 text-sm text-gray-500 dark:text-gray-400">
            Payment method: <span className="font-medium text-gray-700 dark:text-gray-200">Mock payment (simulated)</span>
          </div>

          {!settlement && (
            <button
              type="button"
              onClick={() => setShowMore((s) => !s)}
              className="flex items-center gap-1 text-sm font-medium text-brand-500"
            >
              <Users size={14} /> {showMore ? "Use suggested settlement" : "Choose payer & recipient manually"}
            </button>
          )}
          {settlement && (
            <button
              type="button"
              onClick={() => setShowMore((s) => !s)}
              className="flex items-center gap-1 text-sm font-medium text-brand-500"
            >
              <ChevronDown size={14} className={`transition ${showMore ? "rotate-180" : ""}`} /> More options
            </button>
          )}
          {settlement && showMore && (
            <div className="grid grid-cols-2 gap-3 -mt-2">
              <div>
                <label className="label">Payer</label>
                <select className="input" value={payer} onChange={(e) => setPayer(e.target.value)}>
                  {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Recipient</label>
                <select className="input" value={recipient} onChange={(e) => setRecipient(e.target.value)}>
                  {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={handlePay}>Record Payment</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
