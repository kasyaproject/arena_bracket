-- Add optional logo_url (supports flag:XX, image URL, or resized data URL) on participants

alter table public.participants
  add column if not exists logo_url text null;

notify pgrst, 'reload schema';
