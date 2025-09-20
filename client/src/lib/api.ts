import { apiRequest } from "./queryClient";
import type { 
  NoteWithUploader, 
  NoteWithDetails, 
  CommentWithUser, 
  UserProfile,
  InsertComment 
} from "@shared/schema";

// Platform statistics functions
export async function getPlatformStats(): Promise<{
  notesShared: number;
  activeStudents: number;
  subjects: number;
  universities: number;
}> {
  const response = await fetch('/api/platform/stats');
  if (!response.ok) {
    throw new Error('Failed to fetch platform statistics');
  }
  return response.json();
}

export async function uploadNote(formData: FormData) {
  const response = await apiRequest("POST", "/api/notes", formData);
  return response.json();
}

export async function downloadNote(id: string) {
  window.open(`/api/notes/${id}/download`, '_blank');
}

export async function getNotes(params?: { subject?: string; search?: string }): Promise<{
  notes: NoteWithUploader[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}> {
  const searchParams = new URLSearchParams();
  if (params?.subject) searchParams.append('subject', params.subject);
  if (params?.search) searchParams.append('search', params.search);
  
  const response = await fetch(`/api/notes?${searchParams.toString()}`);
  if (!response.ok) throw new Error('Failed to fetch notes');
  return response.json();
}

export async function getFeaturedNotes(): Promise<NoteWithUploader[]> {
  const response = await fetch('/api/notes/featured');
  if (!response.ok) throw new Error('Failed to fetch featured notes');
  return response.json();
}

export async function getRecentNotes(): Promise<NoteWithUploader[]> {
  const response = await fetch('/api/notes/recent');
  if (!response.ok) throw new Error('Failed to fetch recent notes');
  return response.json();
}

// Note details with user context (bookmarks, ratings, etc.)
export async function getNoteDetails(id: string): Promise<NoteWithDetails> {
  const response = await fetch(`/api/notes/${id}/details`);
  if (!response.ok) throw new Error('Failed to fetch note details');
  return response.json();
}

// Comments
export async function getNoteComments(noteId: string): Promise<CommentWithUser[]> {
  const response = await fetch(`/api/notes/${noteId}/comments`);
  if (!response.ok) throw new Error('Failed to fetch comments');
  return response.json();
}

export async function createComment(data: { noteId: string; content: string; parentId?: string }) {
  const response = await apiRequest("POST", "/api/comments", data);
  return response.json();
}

// User profile and data
export async function getUserProfile(): Promise<UserProfile> {
  const response = await fetch('/api/user/profile');
  if (!response.ok) throw new Error('Failed to fetch user profile');
  return response.json();
}

export async function getUserNotes(): Promise<NoteWithUploader[]> {
  const response = await fetch('/api/user/notes');
  if (!response.ok) throw new Error('Failed to fetch user notes');
  return response.json();
}

export async function getUserBookmarks(): Promise<NoteWithUploader[]> {
  const response = await fetch('/api/user/bookmarks');
  if (!response.ok) throw new Error('Failed to fetch user bookmarks');
  return response.json();
}

export async function getUserStats(): Promise<{
  totalViews: number;
  avgRating: number;
  thisMonthUploads: number;
  thisMonthDownloads: number;
}> {
  const response = await fetch('/api/user/stats');
  if (!response.ok) throw new Error('Failed to fetch user stats');
  return response.json();
}

// Bookmarks
export async function createBookmark(noteId: string) {
  const response = await apiRequest("POST", "/api/bookmarks", { noteId });
  return response.json();
}

export async function removeBookmark(noteId: string) {
  const response = await apiRequest("DELETE", `/api/bookmarks/${noteId}`);
  return response.json();
}

// Enhanced search with advanced filtering
export async function searchNotes(params: {
  search?: string;
  subject?: string;
  fileType?: string;
  professor?: string;
  course?: string;
  semester?: string;
  minRating?: number;
  sortBy?: string;
  tags?: string;
  page?: number;
  limit?: number;
}): Promise<{
  notes: NoteWithUploader[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}> {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, value.toString());
    }
  });

  const response = await fetch(`/api/notes?${searchParams.toString()}`);
  if (!response.ok) throw new Error('Failed to search notes');

  const serverData = await response.json();

  // Merge public transcripts saved in localStorage so published transcripts appear in searches
  try {
    const raw = localStorage.getItem('quill_transcripts');
    if (raw) {
      const transcripts = JSON.parse(raw) as any[];
      const publicTranscripts = transcripts.filter(t => t.isPublic);

      const filtered = publicTranscripts.filter(t => {
        const matchesSearch = params.search ? (
          t.title.toLowerCase().includes((params.search || '').toLowerCase()) ||
          t.content.toLowerCase().includes((params.search || '').toLowerCase())
        ) : true;
        const matchesSubject = params.subject ? (t.subject === params.subject) : true;
        return matchesSearch && matchesSubject;
      }).map(t => ({
        id: t.id,
        title: t.title,
        description: t.content.slice(0, 200),
        subject: t.subject || 'General',
        tags: null,
        course: null,
        professor: null,
        semester: null,
        fileType: 'text',
        fileName: `${t.title}.txt`,
        fileSize: t.content.length,
        filePath: '',
        thumbnailPath: null,
        uploaderId: t.uploader?.id || 'local',
        downloads: 0,
        views: 0,
        rating: '0.00',
        ratingCount: 0,
        isFeatured: false,
        isPublic: true,
        createdAt: t.createdAt,
        uploader: {
          id: t.uploader?.id || 'local',
          username: t.uploader?.username || 'You',
          avatar: undefined,
          reputation: 0,
        }
      } as NoteWithUploader));

      // merge server notes and transcripts
      const mergedNotes = [...filtered, ...(serverData.notes || [])];
      const total = mergedNotes.length;
      const page = serverData.pagination?.page || 1;
      const limit = serverData.pagination?.limit || mergedNotes.length;

      return {
        notes: mergedNotes,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        }
      };
    }
  } catch (err) {
    console.error('Failed to merge transcripts from localStorage', err);
  }

  return serverData;
}

// Search suggestions
export async function getSearchSuggestions(query: string): Promise<string[]> {
  if (query.length < 2) return [];
  
  const response = await fetch(`/api/search/suggestions?query=${encodeURIComponent(query)}`);
  if (!response.ok) throw new Error('Failed to fetch suggestions');
  return response.json();
}

// Trending notes
export async function getTrendingNotes(): Promise<NoteWithUploader[]> {
  const response = await fetch('/api/notes/trending');
  if (!response.ok) throw new Error('Failed to fetch trending notes');
  return response.json();
}

// Personalized recommendations
export async function getPersonalizedRecommendations(): Promise<NoteWithUploader[]> {
  const response = await fetch('/api/notes/recommendations');
  if (!response.ok) throw new Error('Failed to fetch recommendations');
  return response.json();
}

// Related notes for a specific note
export async function getRelatedNotes(noteId: string): Promise<NoteWithUploader[]> {
  const response = await fetch(`/api/notes/${noteId}/related`);
  if (!response.ok) throw new Error('Failed to fetch related notes');
  return response.json();
}
