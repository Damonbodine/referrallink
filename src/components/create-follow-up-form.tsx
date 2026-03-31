"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatEnumLabel } from "@/lib/utils";

const methods = ["Phone", "Email", "InPerson", "Portal"] as const;
const outcomes = ["NoAnswer", "ClientConfirmedAttendance", "ClientMissedAppointment", "ServiceInProgress", "ServiceCompleted", "NeedsReReferral"] as const;

interface CreateFollowUpFormProps {
  referralId: Id<"referrals">;
  open: boolean;
  onClose: () => void;
}

export function CreateFollowUpForm({ referralId, open, onClose }: CreateFollowUpFormProps) {
  const createFollowUp = useMutation(api.followUps.create);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      await createFollowUp({
        referralId,
        followUpDate: fd.get("followUpDate") as string,
        method: fd.get("method") as typeof methods[number],
        outcome: fd.get("outcome") as typeof outcomes[number],
        notes: fd.get("notes") as string,
      });
      onClose();
    } catch (err) {
      console.error("Failed to create follow-up:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Add Follow-up</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><Label htmlFor="followUpDate">Date</Label><Input id="followUpDate" name="followUpDate" type="date" defaultValue={new Date().toISOString().split("T")[0]} required /></div>
          <div>
            <Label>Method</Label>
            <Select name="method" required>
              <SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger>
              <SelectContent>{methods.map((m) => <SelectItem key={m} value={m}>{formatEnumLabel(m)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Outcome</Label>
            <Select name="outcome" required>
              <SelectTrigger><SelectValue placeholder="Select outcome" /></SelectTrigger>
              <SelectContent>{outcomes.map((o) => <SelectItem key={o} value={o}>{formatEnumLabel(o)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label htmlFor="notes">Notes</Label><Textarea id="notes" name="notes" required /></div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Add Follow-up"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}