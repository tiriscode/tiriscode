DELETE FROM sessions
WHERE token_hash IN (
  SELECT token_hash FROM sessions
  WHERE expires_at <= CAST(strftime('%s', 'now') AS INTEGER)
  ORDER BY expires_at
  LIMIT 2000
);

DELETE FROM password_reset_tokens
WHERE token_hash IN (
  SELECT token_hash FROM password_reset_tokens
  WHERE expires_at <= CAST(strftime('%s', 'now') AS INTEGER) OR used_at IS NOT NULL
  ORDER BY expires_at
  LIMIT 2000
);

DELETE FROM oauth_states
WHERE state IN (
  SELECT state FROM oauth_states
  WHERE expires_at <= CAST(strftime('%s', 'now') AS INTEGER) OR used_at IS NOT NULL
  ORDER BY expires_at
  LIMIT 2000
);
