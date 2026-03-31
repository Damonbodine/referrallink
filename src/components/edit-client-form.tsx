"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatEnumLabel } from "@/lib/utils";

const languages = ["English", "Spanish", "Vietnamese", "Mandarin", "Arabic", "Other"] as const;
const incomeLevels = ["BelowPoverty", "LowIncome", "ModerateIncome", "AboveModerate"] as const;
const insuranceStatuses = ["Uninsured", "Medicaid", "Medicare", "Private", "Other"] as const;
const statuses = ["Active", "Inactive", "Archived"] as const;

interface EditClientFormProps {
  client: any;
  open: boolean;
  onClose: () => void;
}

export function EditClientForm({ client, open, onClose }: EditClientFormProps) {
  const updateClient = useMutation(api.clients.update);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      await updateClient({
        clientId: client._id,
        firstName: fd.get("firstName") as string,
        lastName: fd.get("lastName") as string,
        dateOfBirth: fd.get("dateOfBirth") as string,
        phone: fd.get("phone") as string,
        email: fd.get("email") as string,
        street: fd.get("street") as string,
        city: fd.get("city") as string,
        state: fd.get("state") as string,
        zip: fd.get("zip") as string,
        primaryLanguage: fd.get("primaryLanguage") as typeof languages[number],
        householdSize: Number(fd.get("householdSize")),
        incomeLevel: fd.get("incomeLevel") as typeof incomeLevels[number],
        insuranceStatus: fd.get("insuranceStatus") as typeof insuranceStatuses[number],
        notes: (fd.get("notes") as string) || undefined,
        status: fd.get("status") as typeof statuses[number],
      });
      onClose();
    } catch (err) {
      console.error("Failed to update client:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Edit Client</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><Label htmlFor="firstName">First Name</Label><Input id="firstName" name="firstName" defaultValue={client.firstName} /></div>
            <div><Label htmlFor="lastName">Last Name</Label><Input id="lastName" name="lastName" defaultValue={client.lastName} /></div>
            <div><Label htmlFor="dateOfBirth">Date of Birth</Label><Input id="dateOfBirth" name="dateOfBirth" type="date" defaultValue={client.dateOfBirth} /></div>
            <div><Label htmlFor="phone">Phone</Label><Input id="phone" name="phone" defaultValue={client.phone} /></div>
            <div><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" defaultValue={client.email} /></div>
            <div><Label htmlFor="street">Street</Label><Input id="street" name="street" defaultValue={client.street} /></div>
            <div><Label htmlFor="city">City</Label><Input id="city" name="city" defaultValue={client.city} /></div>
            <div><Label htmlFor="state">State</Label><Input id="state" name="state" defaultValue={client.state} /></div>
            <div><Label htmlFor="zip">ZIP</Label><Input id="zip" name="zip" defaultValue={client.zip} /></div>
            <div>
              <Label>Language</Label>
              <Select name="primaryLanguage" defaultValue={client.primaryLanguage}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{languages.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label htmlFor="householdSize">Household Size</Label><Input id="householdSize" name="householdSize" type="number" min={1} defaultValue={client.householdSize} /></div>
            <div>
              <Label>Income Level</Label>
              <Select name="incomeLevel" defaultValue={client.incomeLevel}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{incomeLevels.map((l) => <SelectItem key={l} value={l}>{formatEnumLabel(l)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Insurance</Label>
              <Select name="insuranceStatus" defaultValue={client.insuranceStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{insuranceStatuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select name="status" defaultValue={client.status}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div><Label htmlFor="notes">Notes</Label><Textarea id="notes" name="notes" defaultValue={client.notes ?? ""} /></div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save Changes"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}