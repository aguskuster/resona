alter table meetings
  add column processing_log jsonb not null default '[]'::jsonb;
