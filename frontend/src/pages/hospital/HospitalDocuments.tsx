import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FileText, Plus, Upload } from 'lucide-react';
import { patientService } from '@/services/api/patientService';
import type { MedicalDocumentRef } from '@/types/patient';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/context/ToastContext';
import { formatDate } from '@/utils/dates';

export const HospitalDocuments: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: docs = [], isLoading } = useQuery({
    queryKey: ['medical-docs'],
    queryFn: () => patientService.getDocuments(),
  });
  const { data: patients = [] } = useQuery({
    queryKey: ['hospital-patients'],
    queryFn: () => patientService.getPatients(),
  });

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [patientId, setPatientId] = useState('PAT1001');
  const [fileName, setFileName] = useState('');
  const [category, setCategory] = useState<MedicalDocumentRef['category']>('Lab Report');

  if (isLoading) return <LoadingSkeleton />;

  const filtered = docs.filter((d) => {
    if (categoryFilter !== 'All' && d.category !== categoryFilter) return false;
    if (search.trim() && !`${d.name} ${d.patientId} ${d.category}`.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  });

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenName = fileName.trim() || `${category.replace(/\s+/g, '_')}_${patientId}.pdf`;
    await patientService.uploadDocumentMetadata({
      patientId,
      name: chosenName,
      category,
      uploadedBy: 'Dr. Kavitha Iyer',
      size: '540 KB',
    });
    await queryClient.invalidateQueries({ queryKey: ['medical-docs'] });
    setUploadOpen(false);
    setFileName('');
    toast({
      title: 'Document metadata attached (demo)',
      description: `${chosenName} linked to ${patientId}.`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A4D68]">Medical Documents</h2>
          <p className="text-xs text-brand-muted">
            Demo metadata only — real medical PDFs must be stored on secure backend storage, never in localStorage.
          </p>
        </div>
        <Button size="sm" variant="teal" onClick={() => setUploadOpen(true)}>
          <Plus className="h-4 w-4" />
          Upload Document
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search filename or patient ID..."
          className="h-9 max-w-xs text-xs"
        />
        <Select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-9 w-48 text-xs"
        >
          <option value="All">All Categories</option>
          <option value="Admission Note">Admission Note</option>
          <option value="Discharge Summary">Discharge Summary</option>
          <option value="Lab Report">Lab Report</option>
          <option value="Hospital Bill">Hospital Bill</option>
          <option value="Insurance Card">Insurance Card</option>
          <option value="Photo ID">Photo ID</option>
          <option value="Pre-Auth Form">Pre-Auth Form</option>
          <option value="Diagnostic Scan">Diagnostic Scan</option>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((doc) => (
          <Card key={doc.id} className="p-4 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1 text-xs">
              <p className="truncate font-bold text-brand-text" title={doc.name}>{doc.name}</p>
              <p className="mt-0.5 text-[11px] text-brand-muted">
                Patient <span className="font-mono font-semibold text-[#0A4D68]">{doc.patientId}</span> • {doc.size}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Badge variant="teal">{doc.category}</Badge>
                <span className="text-[10px] text-slate-400">{formatDate(doc.uploadedDate)}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent maxWidthClass="max-w-md">
          <DialogHeader>
            <DialogTitle>Attach Medical Document (Demo)</DialogTitle>
            <DialogDescription>Records filename metadata only — no real PHI uploaded.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpload} className="space-y-3">
            <div className="space-y-1">
              <Label>Patient</Label>
              <Select value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>{p.id} — {p.name}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Document Category</Label>
              <Select value={category} onChange={(e) => setCategory(e.target.value as MedicalDocumentRef['category'])}>
                <option value="Lab Report">Lab Report</option>
                <option value="Hospital Bill">Hospital Bill</option>
                <option value="Admission Note">Admission Note</option>
                <option value="Discharge Summary">Discharge Summary</option>
                <option value="Insurance Card">Insurance Card</option>
                <option value="Photo ID">Photo ID</option>
                <option value="Pre-Auth Form">Pre-Auth Form</option>
                <option value="Diagnostic Scan">Diagnostic Scan</option>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>File Name (or pick file)</Label>
              <Input
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="e.g., ECG_Report_PAT1001.pdf"
              />
              <Input
                type="file"
                className="text-xs"
                onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setUploadOpen(false)}>Cancel</Button>
              <Button type="submit" variant="teal">
                <Upload className="h-3.5 w-3.5" />
                Attach Metadata
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
