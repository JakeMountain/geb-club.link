-- Cover images and official StoryGraph and Goodreads pages for books read. Safe to re-run.
-- Covers: Penguin Random House (images.penguinrandomhouse.com/cover/<ISBN>) for the editions
-- the club picked; Open Library otherwise. A #crop suffix trims a scan with extra margins to 2:3.
-- A cover_url starting with / is a file of our own in public/.
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/14368453-L.jpg', storygraph_url = 'https://app.thestorygraph.com/books/7afddb73-0d19-4698-9047-0b7572fffccc' WHERE position = 1; -- Gödel, Escher, Bach
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/10496793-L.jpg', storygraph_url = 'https://app.thestorygraph.com/books/299846e6-b438-4c45-ab0d-25593b7bef28' WHERE position = 2; -- The Traitor Baru Cormorant
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/10286212-L.jpg', storygraph_url = 'https://app.thestorygraph.com/books/f2a8c0d1-2e6b-4e44-b6a4-83dfa871bbf2' WHERE position = 3; -- The Art of Gathering
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/7913176-L.jpg#crop', storygraph_url = 'https://app.thestorygraph.com/books/1e07075f-bbe5-4280-b1ac-109b756fe091' WHERE position = 4; -- The Sympathizer
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/10827516-L.jpg', storygraph_url = 'https://app.thestorygraph.com/books/13dc501c-2a71-4bda-9b18-bc315c081c6c' WHERE position = 5; -- Hunt, Gather, Parent
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/2000859-L.jpg', storygraph_url = 'https://app.thestorygraph.com/books/4ac0d893-3114-45c0-addd-17a69e3cb8c1' WHERE position = 6; -- The Dragon Never Sleeps
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/10332879-L.jpg', storygraph_url = 'https://app.thestorygraph.com/books/8d991b00-ceaa-4fed-a7a2-ae9407cc512b' WHERE position = 7; -- Ask Iwata
UPDATE books_read SET cover_url = 'https://images.penguinrandomhouse.com/cover/9780812996913', storygraph_url = 'https://app.thestorygraph.com/books/add222ce-7d02-4795-b7d3-3f3f32ad664e' WHERE position = 8; -- Book of Numbers
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/715886-L.jpg', storygraph_url = 'https://app.thestorygraph.com/books/7d63a20c-c0f8-4056-8c88-72f23cd1e5c3' WHERE position = 9; -- Old Path White Clouds
UPDATE books_read SET cover_url = 'https://images.penguinrandomhouse.com/cover/9780062060624', storygraph_url = 'https://app.thestorygraph.com/books/7e020018-45d4-40a2-9787-c385f5d930a6' WHERE position = 10; -- The Song of Achilles
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/13451855-L.jpg', storygraph_url = 'https://app.thestorygraph.com/books/59da5492-34b8-497e-9fc0-8e5738155318' WHERE position = 11; -- The Serpent & the Wings of Night
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/14591634-L.jpg', storygraph_url = 'https://app.thestorygraph.com/books/f595a08f-81b6-409f-b925-e68a0c7c7936' WHERE position = 12; -- Gender/Fucking
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/8802134-L.jpg', storygraph_url = 'https://app.thestorygraph.com/books/76f01d57-00fc-4570-9e71-ab622347c7ba' WHERE position = 13; -- A Memory Called Empire
UPDATE books_read SET cover_url = 'https://images.penguinrandomhouse.com/cover/9780061993459', storygraph_url = 'https://app.thestorygraph.com/books/2466dad1-7790-4070-87b4-39b716f9874b' WHERE position = 14; -- The Gospel in Brief
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/10618463-L.jpg', storygraph_url = 'https://app.thestorygraph.com/books/315b6b70-2fe7-4bd0-b139-02a696ff6fb0' WHERE position = 15; -- The Left Hand of Darkness
UPDATE books_read SET cover_url = 'https://images.penguinrandomhouse.com/cover/9780553296129', storygraph_url = 'https://app.thestorygraph.com/books/0c7f2e19-0113-457b-a005-1ef9ff6b4848' WHERE position = 16; -- Heir to the Empire
UPDATE books_read SET cover_url = 'https://images.penguinrandomhouse.com/cover/9780593544631', storygraph_url = 'https://app.thestorygraph.com/books/b32828a2-a6c0-4a03-8717-0547a6da04b3' WHERE position = 17; -- House of Huawei
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/9159096-L.jpg', storygraph_url = 'https://app.thestorygraph.com/books/e05ff6cb-9731-41d6-80cf-2c432945ca0e' WHERE position = 18; -- 10:04
UPDATE books_read SET cover_url = 'https://images.penguinrandomhouse.com/cover/9781400078431', storygraph_url = 'https://app.thestorygraph.com/books/41e98516-d52e-42b0-8dd9-ee93be8534dc' WHERE position = 19; -- The Year of Magical Thinking
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/7355949-L.jpg', storygraph_url = 'https://app.thestorygraph.com/books/92b37194-21e3-494e-8f4d-11843d8331a0' WHERE position = 20; -- Ancillary Justice
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/415115-L.jpg', storygraph_url = 'https://app.thestorygraph.com/books/21b169f6-e6b9-4867-b168-0ac141b1024a' WHERE position = 21; -- Cod
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/10226290-L.jpg', storygraph_url = 'https://app.thestorygraph.com/books/a4f97770-d661-4687-944e-89e02077190d' WHERE position = 22; -- Piranesi
UPDATE books_read SET cover_url = '/cover-files/the-end-of-everything.webp', storygraph_url = 'https://app.thestorygraph.com/books/2fd37525-9dd5-424f-8001-4b4fcb2e017e' WHERE position = 23; -- The End of Everything

-- Official Goodreads pages.
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/24113' WHERE position = 1; -- Gödel, Escher, Bach
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/23444482' WHERE position = 2; -- The Traitor Baru Cormorant
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/37424706' WHERE position = 3; -- The Art of Gathering
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/23168277' WHERE position = 4; -- The Sympathizer
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/54304028' WHERE position = 5; -- Hunt, Gather, Parent
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/1808064' WHERE position = 6; -- The Dragon Never Sleeps
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/54736620' WHERE position = 7; -- Ask Iwata
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/232443525' WHERE position = 8; -- Book of Numbers
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/241899' WHERE position = 9; -- Old Path White Clouds
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/11250317' WHERE position = 10; -- The Song of Achilles
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/60714999' WHERE position = 11; -- The Serpent & the Wings of Night
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/126133971' WHERE position = 12; -- Gender/Fucking
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/37794149' WHERE position = 13; -- A Memory Called Empire
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/215012994' WHERE position = 14; -- The Gospel in Brief
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/18423' WHERE position = 15; -- The Left Hand of Darkness
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/216443' WHERE position = 16; -- Heir to the Empire
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/214490408' WHERE position = 17; -- House of Huawei
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/20613582' WHERE position = 18; -- 10:04
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/7815' WHERE position = 19; -- The Year of Magical Thinking
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/17333324' WHERE position = 20; -- Ancillary Justice
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/64895' WHERE position = 21; -- Cod
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/50202953' WHERE position = 22; -- Piranesi
UPDATE books_read SET goodreads_url = 'https://www.goodreads.com/book/show/241835818' WHERE position = 23; -- The End of Everything
UPDATE books_read SET cover_url = 'https://covers.openlibrary.org/b/id/13028635-L.jpg', goodreads_url = 'https://www.goodreads.com/book/show/61242426', storygraph_url = 'https://app.thestorygraph.com/books/34c66d4e-2363-4a88-a43e-40baacae7afa' WHERE position = 24; -- Legends & Lattes
