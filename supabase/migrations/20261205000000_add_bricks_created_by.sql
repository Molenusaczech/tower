alter table public.bricks
add column created_by text not null default 'Anonymous';
