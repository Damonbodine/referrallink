"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const allStatuses = ["Draft", "Sent", "Accepted", "InProgress", "Completed", "Declined", "NoShow", "Expired"] as const;

interface UpdateStatusFormProps {
  referralId: Id<"referrals">;
  currentStatus: string;
  open: boolean;
  onClose: () => void;
}

export function UpdateStatusForm({ referralId, currentStatus, open, onClose }: UpdateStatusFormProps) {
  const updateStatus = useMutation(api.referrals.updateStatus);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(currentStatus);
  const [declineReason, setDeclineReason] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateStatus({
        referralId,
        status: status as typeof allStatuses[number],
        declineReason: status === "Declined" ? declineReason : undefined,
      });
      onClose();
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Update Referral Status</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>New Status</Label>
            <Select value={status} onValueChange={(v) => { if (v !== null) setStatus(v); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{allStatuses.map((s) => <SelectItem key={s} value={s}>{s === "InProgress" ? "In Progress" : s === "NoShow" ? "No Show" : s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          {status === "Declined" && (
            <div>
              <Label htmlFor="declineReason">Decline Reason</Label>
              <Textarea id="declineReason" value={declineReason} onChange={(e) => setDeclineReason(e.target.value)} required />
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Updating..." : "Update Status"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}