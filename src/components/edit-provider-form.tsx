"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { formatEnumLabel } from "@/lib/utils";

const serviceCategories = ["Housing", "FoodAssistance", "MentalHealth", "SubstanceAbuse", "Employment", "LegalAid", "Healthcare", "ChildCare", "Transportation", "Education", "DomesticViolence", "DisabilityServices", "SeniorServices", "FinancialAssistance"] as const;
const capacities = ["Available", "Limited", "Full"] as const;

interface EditProviderFormProps {
  provider: any;
  open: boolean;
  onClose: () => void;
}

export function EditProviderForm({ provider, open, onClose }: EditProviderFormProps) {
  const updateProvider = useMutation(api.providers.update);
  const [loading, setLoading] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(provider.serviceCategories ?? []);
  const [languages, setLanguages] = useState<string[]>(provider.languages ?? ["English"]);
  const [languageInput, setLanguageInput] = useState("");
  const [accepting, setAccepting] = useState(provider.acceptingReferrals);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const addLanguage = () => {
    if (languageInput.trim() && !languages.includes(languageInput.trim())) {
      setLanguages((prev) => [...prev, languageInput.trim()]);
      setLanguageInput("");
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      await updateProvider({
        providerId: provider._id,
        organizationName: fd.get("organizationName") as string,
        contactName: fd.get("contactName") as string,
        contactEmail: fd.get("contactEmail") as string,
        contactPhone: fd.get("contactPhone") as string,
        street: fd.get("street") as string,
        city: fd.get("city") as string,
        state: fd.get("state") as string,
        zip: fd.get("zip") as string,
        serviceCategories: selectedCategories as any,
        acceptingReferrals: accepting,
        capacity: fd.get("capacity") as typeof capacities[number],
        languages,
        hoursOfOperation: (fd.get("hoursOfOperation") as string) || undefined,
        eligibilityNotes: (fd.get("eligibilityNotes") as string) || undefined,
        website: (fd.get("website") as string) || undefined,
      });
      onClose();
    } catch (err) {
      console.error("Failed to update provider:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Edit Provider</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><Label htmlFor="organizationName">Organization Name</Label><Input id="organizationName" name="organizationName" defaultValue={provider.organizationName} required /></div>
            <div><Label htmlFor="contactName">Contact Name</Label><Input id="contactName" name="contactName" defaultValue={provider.contactName} required /></div>
            <div><Label htmlFor="contactEmail">Contact Email</Label><Input id="contactEmail" name="contactEmail" type="email" defaultValue={provider.contactEmail} required /></div>
            <div><Label htmlFor="contactPhone">Contact Phone</Label><Input id="contactPhone" name="contactPhone" defaultValue={provider.contactPhone} required /></div>
            <div><Label htmlFor="street">Street</Label><Input id="street" name="street" defaultValue={provider.street} required /></div>
            <div><Label htmlFor="city">City</Label><Input id="city" name="city" defaultValue={provider.city} required /></div>
            <div><Label htmlFor="state">State</Label><Input id="state" name="state" defaultValue={provider.state} required /></div>
            <div><Label htmlFor="zip">ZIP</Label><Input id="zip" name="zip" defaultValue={provider.zip} required /></div>
            <div><Label htmlFor="website">Website</Label><Input id="website" name="website" defaultValue={provider.website ?? ""} /></div>
          </div>

          <div>
            <Label>Service Categories</Label>
            <div className="flex flex-wrap gap-2 mt-1">
              {serviceCategories.map((cat) => (
                <Badge key={cat} variant={selectedCategories.includes(cat) ? "default" : "outline"} className="cursor-pointer" onClick={() => toggleCategory(cat)}>
                  {formatEnumLabel(cat)}
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Capacity</Label>
              <Select name="capacity" defaultValue={provider.capacity}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{capacities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2 pt-6">
              <Checkbox id="accepting" checked={accepting} onCheckedChange={(v) => setAccepting(!!v)} />
              <Label htmlFor="accepting">Accepting Referrals</Label>
            </div>
          </div>

          <div>
            <Label>Languages</Label>
            <div className="flex gap-2 mt-1">
              <Input value={languageInput} onChange={(e) => setLanguageInput(e.target.value)} placeholder="Add language" onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLanguage())} />
              <Button type="button" variant="outline" onClick={addLanguage}>Add</Button>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {languages.map((l) => (
                <Badge key={l} variant="secondary">{l} <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => setLanguages((prev) => prev.filter((x) => x !== l))} /></Badge>
              ))}
            </div>
          </div>

          <div><Label htmlFor="hoursOfOperation">Hours of Operation</Label><Input id="hoursOfOperation" name="hoursOfOperation" defaultValue={provider.hoursOfOperation ?? ""} /></div>
          <div><Label htmlFor="eligibilityNotes">Eligibility Notes</Label><Input id="eligibilityNotes" name="eligibilityNotes" defaultValue={provider.eligibilityNotes ?? ""} /></div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save Changes"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}