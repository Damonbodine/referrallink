"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Id } from "@convex/_generated/dataModel";
import { formatEnumLabel } from "@/lib/utils";

const languages = ["English", "Spanish", "Vietnamese", "Mandarin", "Arabic", "Other"] as const;
const incomeLevels = ["BelowPoverty", "LowIncome", "ModerateIncome", "AboveModerate"] as const;
const insuranceStatuses = ["Uninsured", "Medicaid", "Medicare", "Private", "Other"] as const;
const statuses = ["Active", "Inactive", "Archived"] as const;

interface CreateClientFormProps {
  open: boolean;
  onClose: () => void;
}

export function CreateClientForm({ open, onClose }: CreateClientFormProps) {
  const createClient = useMutation(api.clients.create);
  const users = useQuery(api.users.list);
  const caseManagers = (users ?? []).filter((u: any) => u.role === "CaseManager" || u.role === "Admin");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      await createClient({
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
        assignedCaseManagerId: fd.get("assignedCaseManagerId") as Id<"users">,
      });
      onClose();
    } catch (err) {
      console.error("Failed to create client:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>New Client</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><Label htmlFor="firstName">First Name</Label><Input id="firstName" name="firstName" required /></div>
            <div><Label htmlFor="lastName">Last Name</Label><Input id="lastName" name="lastName" required /></div>
            <div><Label htmlFor="dateOfBirth">Date of Birth</Label><Input id="dateOfBirth" name="dateOfBirth" type="date" required /></div>
            <div><Label htmlFor="phone">Phone</Label><Input id="phone" name="phone" required /></div>
            <div><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required /></div>
            <div><Label htmlFor="street">Street</Label><Input id="street" name="street" required /></div>
            <div><Label htmlFor="city">City</Label><Input id="city" name="city" required /></div>
            <div><Label htmlFor="state">State</Label><Input id="state" name="state" required /></div>
            <div><Label htmlFor="zip">ZIP</Label><Input id="zip" name="zip" required /></div>
            <div>
              <Label>Language</Label>
              <Select name="primaryLanguage" required>
                <SelectTrigger><SelectValue placeholder="Select language" /></SelectTrigger>
                <SelectContent>{languages.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label htmlFor="householdSize">Household Size</Label><Input id="householdSize" name="householdSize" type="number" min={1} required /></div>
            <div>
              <Label>Income Level</Label>
              <Select name="incomeLevel" required>
                <SelectTrigger><SelectValue placeholder="Select income" /></SelectTrigger>
                <SelectContent>{incomeLevels.map((l) => <SelectItem key={l} value={l}>{formatEnumLabel(l)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Insurance</Label>
              <Select name="insuranceStatus" required>
                <SelectTrigger><SelectValue placeholder="Select insurance" /></SelectTrigger>
                <SelectContent>{insuranceStatuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select name="status" defaultValue="Active" required>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Case Manager</Label>
              <Select name="assignedCaseManagerId" required>
                <SelectTrigger><SelectValue placeholder="Assign case manager" /></SelectTrigger>
                <SelectContent>{caseManagers.map((u: any) => <SelectItem key={u._id} value={u._id}>{u.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div><Label htmlFor="notes">Notes</Label><Textarea id="notes" name="notes" /></div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Creating..." : "Create Client"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}