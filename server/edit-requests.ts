import { randomUUID } from 'crypto';

export type EditRequestStatus = 'pending' | 'approved' | 'rejected';

export interface EditRequest {
  id: string;
  noteId: string;
  requesterId: string;
  status: EditRequestStatus;
  createdAt: Date;
  decidedBy?: string | null;
  decidedAt?: Date | null;
}

const requests = new Map<string, EditRequest>();

export function createEditRequest(noteId: string, requesterId: string) {
  const id = randomUUID();
  const r: EditRequest = {
    id,
    noteId,
    requesterId,
    status: 'pending',
    createdAt: new Date(),
    decidedBy: null,
    decidedAt: null,
  };
  requests.set(id, r);
  return r;
}

export function getRequestsForNote(noteId: string) {
  return Array.from(requests.values()).filter(r => r.noteId === noteId);
}

export function getRequestsForOwner(ownerId: string, notesOwned: string[]) {
  // notesOwned is a list of note ids owned by the user
  return Array.from(requests.values()).filter(r => notesOwned.includes(r.noteId));
}

export function getRequestById(id: string) {
  return requests.get(id) || null;
}

export function approveRequest(id: string, approverId: string) {
  const r = requests.get(id);
  if (!r) return null;
  r.status = 'approved';
  r.decidedBy = approverId;
  r.decidedAt = new Date();
  requests.set(id, r);
  return r;
}

export function rejectRequest(id: string, approverId: string) {
  const r = requests.get(id);
  if (!r) return null;
  r.status = 'rejected';
  r.decidedBy = approverId;
  r.decidedAt = new Date();
  requests.set(id, r);
  return r;
}

export function isEditApproved(noteId: string, userId: string) {
  return Array.from(requests.values()).some(r => r.noteId === noteId && r.requesterId === userId && r.status === 'approved');
}
