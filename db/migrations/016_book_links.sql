-- 2026-12-15: direct Goodreads and StoryGraph book pages instead of search links.
-- Goodreads pages for books read live in db/book_media.sql (run after this).
ALTER TABLE books_read ADD COLUMN goodreads_url TEXT;
ALTER TABLE candidates ADD COLUMN storygraph_url TEXT;
ALTER TABLE candidates ADD COLUMN goodreads_url TEXT;
ALTER TABLE want_to_read ADD COLUMN storygraph_url TEXT;
ALTER TABLE want_to_read ADD COLUMN goodreads_url TEXT;
