BEGIN;
ALTER TABLE public."Book" SET SCHEMA "Library";
ALTER TABLE public."Author" SET SCHEMA "Library";
ALTER TABLE public."BookAuthor" SET SCHEMA "Library";
ALTER TABLE public."BookLabel" SET SCHEMA "Library";
ALTER TABLE public."Continent" SET SCHEMA "Library";
ALTER TABLE public."Country" SET SCHEMA "Library";
ALTER TABLE public."Group" SET SCHEMA "Library";
ALTER TABLE public."Label" SET SCHEMA "Library";
ALTER TABLE public."Language" SET SCHEMA "Library";
ALTER TABLE public."LibraryLocation" SET SCHEMA "Library";
ALTER TABLE public."Publisher" SET SCHEMA "Library";
ALTER TABLE public."Status" SET SCHEMA "Library";
ALTER TABLE public."Type" SET SCHEMA "Library";

ALTER VIEW public.translator_view SET SCHEMA "Library";
ALTER VIEW public.language_view SET SCHEMA "Library";
ALTER VIEW public.author_view SET SCHEMA "Library";
ALTER VIEW public.book_full_view SET SCHEMA "Library";

ALTER FUNCTION public.get_filtered_authors(text, text[], text, text) SET SCHEMA "Library";
ALTER FUNCTION public.get_filtered_countries(varchar, varchar, text, text[]) SET SCHEMA "Library";
ALTER FUNCTION public.get_filtered_stats(varchar, varchar, text[]) SET SCHEMA "Library";

ALTER FUNCTION "Library".get_filtered_authors(text, text[], text, text) SET search_path = "Library";
ALTER FUNCTION "Library".get_filtered_countries(varchar, varchar, text, text[]) SET search_path = "Library";
ALTER FUNCTION "Library".get_filtered_stats(varchar, varchar, text[]) SET search_path = "Library";

GRANT USAGE ON SCHEMA "Library" TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA "Library" TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA "Library" TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA "Library" TO anon, authenticated, service_role;

COMMIT;