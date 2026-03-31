"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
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

const serviceCategories = ["Housing", "FoodAssistance", "MentalHealth", "SubstanceAbuse", "Employment", "LegalAid", "Healthcare", "ChildCare", "Transportation", "Education", "DomesticViolence", "DisabilityServices", "SeniorServices", "FinancialAssistance"] as const;
const urgencies = ["Routine", "Urgent", "Emergency"] as const;

interface CreateReferralFormProps {
  open: boolean;
  onClose: () => void;
}

export function CreateReferralForm({ open, onClose }: CreateReferralFormProps) {
  const createReferral = useMutation(api.referrals.create);
  const user = useQuery(api.users.getCurrentUser);
  const clients = useQuery(api.clients.list, user === undefined ? "skip" : {});
  const providers = useQuery(api.providers.list, user === undefined ? "skip" : {});
  const [loading, setLoading] = useState(false);
  const [consent, setConsent] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      await createReferral({
        clientId: fd.get("clientId") as Id<"clients">,
        providerId: fd.get("providerId") as Id<"providers">,
        serviceCategory: fd.get("serviceCategory") as typeof serviceCategories[number],
        urgency: fd.get("urgency") as typeof urgencies[number],
        status: fd.get("status") as "Draft" | "Sent",
        referralDate: fd.get("referralDate") as string,
        targetDate: (fd.get("targetDate") as string) || undefined,
        reasonForReferral: fd.get("reasonForReferral") as string,
        clientConsent: consent,
        specialInstructions: (fd.get("specialInstructions") as string) || undefined,
      });
      onClose();
    } catch (err) {
      console.error("Failed to create referral:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>New Referral</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Client</Label>
              <Select name="clientId" required>
                <SelectTrigger><SelectValue placeholder="Select client" /></SelectTrigger>
                <SelectContent>
                  {(clients ?? []).map((c: any) => <SelectItem key={c._id} value={c._id}>{c.firstName} {c.lastName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Provider</Label>
              <Select name="providerId" required>
                <SelectTrigger><SelectValue placeholder="Select provider" /></SelectTrigger>
                <SelectContent>
                  {(providers ?? []).filter((p: any) => p.acceptingReferrals).map((p: any) => <SelectItem key={p._id} value={p._id}>{p.organizationName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Service Category</Label>
              <Select name="serviceCategory" required>
                <SelectTrigger><SelectValue placeholder="Select service" /></SelectTrigger>
                <SelectContent>{serviceCategories.map((c) => <SelectItem key={c} value={c}>{formatEnumLabel(c)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Urgency</Label>
              <Select name="urgency" defaultValue="Routine" required>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{urgencies.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select name="status" defaultValue="Draft" required>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Draft">Draft</SelectItem>
                  <SelectItem value="Sent">Sent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label htmlFor="referralDate">Referral Date</Label><Input id="referralDate" name="referralDate" type="date" defaultValue={new Date().toISOString().split("T")[0]} required /></div>
            <div><Label htmlFor="targetDate">Target Date</Label><Input id="targetDate" name="targetDate" type="date" /></div>
          </div>
          <div><Label htmlFor="reasonForReferral">Reason for Referral</Label><Textarea id="reasonForReferral" name="reasonForReferral" required /></div>
          <div><Label htmlFor="specialInstructions">Special Instructions</Label><Textarea id="specialInstructions" name="specialInstructions" /></div>
          <div className="flex items-center gap-2">
            <Checkbox id="consent" checked={consent} onCheckedChange={(v) => setConsent(!!v)} />
            <Label htmlFor="consent">Client has given consent for this referral</Label>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Creating..." : "Create Referral"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}