// Client-side configuration. The publishable/anon key is designed for browser use;
// access is restricted by the database RLS policies in supabase/migrations.
window.FUTEBOL_ART_SUPABASE = {
  url: 'https://ngbrkeiavdqzaljfrtwc.supabase.co',
  publishableKey: 'sb_publishable_pONlNm1bqfjgBd9ASUgfRA_JEctLTiG',
  // Keep the project subpath for GitHub Pages, for example /futebol-art/.
  siteUrl: new URL('.', window.location.href).href
};

if (window.FUTEBOL_ART_SUPABASE.url && window.FUTEBOL_ART_SUPABASE.publishableKey) {
  document.documentElement.classList.add('cloud-auth-required');
}
