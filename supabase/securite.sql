-- Verrou de la base : tout le monde lit les recettes, seul le compte admin écrit.
-- À exécuter une fois dans Supabase (SQL Editor), après avoir créé le compte
-- admin dans Authentication > Users. Peut être relancé sans risque.
-- Aucune recette ni photo n'est modifiée. Retour arrière : voir la fin du fichier.

begin;

-- 1. Qui est admin. Le schéma « prive » n'est pas exposé par l'API.
create schema if not exists prive;
revoke all on schema prive from public, anon, authenticated;
create table if not exists prive.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table prive.admins enable row level security;

do $$
declare
  adresse text := 'ADRESSE_ADMIN';   -- ← l'e-mail du compte admin
begin
  insert into prive.admins (user_id)
    select id from auth.users where lower(email) = lower(adresse)
    on conflict do nothing;
  if not exists (select 1 from prive.admins a join auth.users u on u.id = a.user_id
                 where lower(u.email) = lower(adresse)) then
    raise exception 'Aucun compte avec l''adresse % : crée-le dans Authentication > Users', adresse;
  end if;
end $$;

create or replace function public.est_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from prive.admins where user_id = auth.uid()) $$;
revoke all on function public.est_admin() from public;
grant execute on function public.est_admin() to anon, authenticated;

-- 2. Recettes. Les règles « restrictive » s'ajoutent à toutes les autres :
--    même si une ancienne règle ouverte subsiste, l'écriture reste refusée.
alter table public.recettes enable row level security;
grant select on public.recettes to anon, authenticated;
grant insert, update, delete on public.recettes to authenticated;

drop policy if exists "verrou ajout" on public.recettes;
drop policy if exists "verrou modification" on public.recettes;
drop policy if exists "verrou suppression" on public.recettes;
drop policy if exists "lecture pour tous" on public.recettes;
drop policy if exists "admin ecrit" on public.recettes;

create policy "verrou ajout" on public.recettes as restrictive for insert
  to public with check ((select public.est_admin()));
create policy "verrou modification" on public.recettes as restrictive for update
  to public using ((select public.est_admin())) with check ((select public.est_admin()));
create policy "verrou suppression" on public.recettes as restrictive for delete
  to public using ((select public.est_admin()));
create policy "lecture pour tous" on public.recettes for select
  to anon, authenticated using (true);
create policy "admin ecrit" on public.recettes for all
  to authenticated using ((select public.est_admin())) with check ((select public.est_admin()));

-- 3. Photos : mêmes règles, limitées au bucket des recettes. Le bucket est
--    public : l'affichage des photos ne dépend pas de ces règles.
drop policy if exists "verrou photos ajout" on storage.objects;
drop policy if exists "verrou photos modification" on storage.objects;
drop policy if exists "verrou photos suppression" on storage.objects;
drop policy if exists "admin photos" on storage.objects;

create policy "verrou photos ajout" on storage.objects as restrictive for insert
  to public with check (bucket_id <> 'recettes-photos' or (select public.est_admin()));
create policy "verrou photos modification" on storage.objects as restrictive for update
  to public using (bucket_id <> 'recettes-photos' or (select public.est_admin()))
  with check (bucket_id <> 'recettes-photos' or (select public.est_admin()));
create policy "verrou photos suppression" on storage.objects as restrictive for delete
  to public using (bucket_id <> 'recettes-photos' or (select public.est_admin()));
create policy "admin photos" on storage.objects for all
  to authenticated using (bucket_id = 'recettes-photos' and (select public.est_admin()))
  with check (bucket_id = 'recettes-photos' and (select public.est_admin()));

commit;

-- Contrôle : doit afficher 1 admin, et les règles « verrou » en RESTRICTIVE.
select (select count(*) from prive.admins) as admins, schemaname, tablename, policyname, permissive, cmd
  from pg_policies
 where (schemaname, tablename) in (('public', 'recettes'), ('storage', 'objects'))
 order by schemaname, tablename, policyname;

-- Retour arrière (rouvre l'écriture aux anciennes règles) :
--   drop policy "verrou ajout" on public.recettes;
--   drop policy "verrou modification" on public.recettes;
--   drop policy "verrou suppression" on public.recettes;
--   drop policy "verrou photos ajout" on storage.objects;
--   drop policy "verrou photos modification" on storage.objects;
--   drop policy "verrou photos suppression" on storage.objects;
