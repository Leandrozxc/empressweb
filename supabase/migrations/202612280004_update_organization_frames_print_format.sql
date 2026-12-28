-- Update organization_frames.print_format allowed values to match EMPress Photobooth's
-- official print formats (replacing 2x6 with 2x8 and adding 4x6).

alter table public.organization_frames
  drop constraint if exists organization_frames_print_format_check;

alter table public.organization_frames
  add constraint organization_frames_print_format_check check (
    print_format in ('1x4', '2x8', '4x6', 'custom')
  );
