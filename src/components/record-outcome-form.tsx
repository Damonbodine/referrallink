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
import { Checkbox } from "@/components/ui/checkbox";
import { formatEnumLabel } from "@/lib/utils";

const outcomeStatuses = ["Successful", "PartiallySuccessful", "Unsuccessful", "ClientWithdrew", "ProviderUnableToServe"] as const;
const satisfactionLevels = ["VeryDissatisfied", "Dissatisfied", "Neutral", "Satisfied", "VerySatisfied"] as const;

interface RecordOutcomeFormProps {
  referralId: Id<"referrals">;
  open: boolean;
  onClose: () => void;
}

export function RecordOutcomeForm({ referralId, open, onClose }: RecordOutcomeFormProps) {
  const createOutcome = useMutation(api.referralOutcomes.create);
  const [loading, setLoading] = useState(false);
  const [followUpNeeded, setFollowUpNeeded] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      await createOutcome({
        referralId,
        outcomeDate: fd.get("outcomeDate") as string,
        outcomeStatus: fd.get("outcomeStatus") as typeof outcomeStatuses[number],
        servicesProvided: fd.get("servicesProvided") as string,
        clientSatisfaction: (fd.get("clientSatisfaction") as typeof satisfactionLevels[number]) || undefined,
        followUpNeeded,
        followUpNotes: (fd.get("followUpNotes") as string) || undefined,
      });
      onClose();
    } catch (err) {
      console.error("Failed to record outcome:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Record Outcome</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><Label htmlFor="outcomeDate">Outcome Date</Label><Input id="outcomeDate" name="outcomeDate" type="date" defaultValue={new Date().toISOString().split("T")[0]} required /></div>
          <div>
            <Label>Outcome Status</Label>
            <Select name="outcomeStatus" required>
              <SelectTrigger><SelectValue placeholder="Select outcome" /></SelectTrigger>
              <SelectContent>{outcomeStatuses.map((s) => <SelectItem key={s} value={s}>{formatEnumLabel(s)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label htmlFor="servicesProvided">Services Provided</Label><Textarea id="servicesProvided" name="servicesProvided" required /></div>
          <div>
            <Label>Client Satisfaction</Label>
            <Select name="clientSatisfaction">
              <SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger>
              <SelectContent>{satisfactionLevels.map((s) => <SelectItem key={s} value={s}>{formatEnumLabel(s)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="followUpNeeded" checked={followUpNeeded} onCheckedChange={(v) => setFollowUpNeeded(!!v)} />
            <Label htmlFor="followUpNeeded">Follow-up Needed</Label>
          </div>
          {followUpNeeded && (
            <div><Label htmlFor="followUpNotes">Follow-up Notes</Label><Textarea id="followUpNotes" name="followUpNotes" /></div>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Record Outcome"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}