export type NoteStatus = 'draft' | 'active' | 'done';

export type Note = {
  id: string;
  title: string;
  content: string;
  status: string;
  created_at: string;
  updated_at: string;
};

export type NoteInput = {
  title: string;
  content: string;
  status: NoteStatus;
};
