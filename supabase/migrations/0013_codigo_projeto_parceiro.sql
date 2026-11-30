-- Cartinhas de projetos parceiros usam outra letra no código (ex.: B001), pedido de 30/11/2026.
alter table public.cartinhas drop constraint cartinhas_codigo_check;
alter table public.cartinhas add constraint cartinhas_codigo_check check (codigo ~ '^[A-Z]\d{3,4}$');
