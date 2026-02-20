-- ============================================
-- MIGRACAO: Storage para imagens de refeições
-- ============================================

-- Cria bucket público (idempotente)
insert into storage.buckets (id, name, public)
values ('meal-images', 'meal-images', true)
on conflict (id) do nothing;

-- Limpa policies antigas para evitar conflito de nomes
drop policy if exists "meal_images_public_read" on storage.objects;
drop policy if exists "meal_images_auth_insert" on storage.objects;
drop policy if exists "meal_images_auth_update" on storage.objects;
drop policy if exists "meal_images_auth_delete" on storage.objects;

-- Leitura pública das imagens
create policy "meal_images_public_read"
on storage.objects
for select
to public
using (bucket_id = 'meal-images');

-- Usuário autenticado pode enviar imagens para o bucket
create policy "meal_images_auth_insert"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'meal-images');

-- Usuário autenticado pode atualizar objetos do bucket
create policy "meal_images_auth_update"
on storage.objects
for update
to authenticated
using (bucket_id = 'meal-images')
with check (bucket_id = 'meal-images');

-- Usuário autenticado pode deletar objetos do bucket
create policy "meal_images_auth_delete"
on storage.objects
for delete
to authenticated
using (bucket_id = 'meal-images');
