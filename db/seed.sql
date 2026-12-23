INSERT INTO url_table (code, url, hits) VALUES
  ('1fj3s0',    'https://google.com',  2),
  ('9dnjh3',   'https://apple.com',   14),
  ('13rr13',   'https://reddit.com',  0),
  ('0y83v7',    'https://amazon.com',  7),
  ('38jg5w', 'https://youtube.com', 31)
ON CONFLICT (code) DO NOTHING;