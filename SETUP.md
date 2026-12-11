# Ativar login e sincronização do FUTEBOL ART.

O app continua abrindo em modo local enquanto `supabase-config.js` estiver sem URL e chave. Para ativar contas e sincronização entre dispositivos, configure um projeto Supabase e hospede o app em um endereço HTTP/HTTPS.

## 1. Criar e preparar o projeto

1. Crie um projeto no Supabase e guarde a **Project URL** e a **publishable key** (ou a chave `anon` legada).
2. No SQL Editor do Supabase, execute na ordem `migrations/0001_accounts_and_sync.sql` e `migrations/0002_roles_approval_and_permissions.sql`.
3. Em Authentication → URL Configuration, configure o endereço público do app como Site URL e inclua os endereços locais de desenvolvimento e os URLs de recuperação/convite na lista de Redirect URLs.
4. Para permitir que alguém crie o próprio acesso pelo botão **Novo acesso**, habilite cadastro por e-mail em Authentication → Settings. Cada novo cadastro recebe o perfil comum e fica bloqueado até aprovação de um OWNER ou ADMIN. Se preferir manter o cadastro público desativado, use **Convidar usuário** na Administração de Usuários; esse caminho exige a função `invite-user` publicada e o envio de e-mail funcionando.

As políticas de Row Level Security limitam cada usuário às próprias linhas e bloqueiam Histórico e Financeiro para usuários comuns. As funções administrativas executam operações entre contas apenas após verificar o papel do solicitante.

## 2. Criar o administrador inicial

Crie o primeiro usuário pelo painel de Authentication do Supabase. Depois, no SQL Editor, promova esse usuário a OWNER, substituindo pelo e-mail real:

```sql
update public.app_roles as roles
set role = 'owner', approval_status = 'approved'
from auth.users as auth_user
where roles.user_id = auth_user.id
  and lower(auth_user.email) = lower('ADMIN_EMAIL');
```

O OWNER inicial poderá convidar usuários pela opção **Administração de Usuários**. Os usuários convidados definem a própria senha pelo link e aguardam a aprovação de um OWNER ou ADMIN antes de acessar o app.

## 3. Publicar a função de convites

Instale/entre no Supabase CLI e, a partir desta pasta `outputs/`, associe o projeto e publique a função:

```sh
supabase login
supabase link --project-ref SEU_PROJECT_REF
supabase secrets set APP_URL=https://seu-app.example
supabase functions deploy invite-user
supabase functions deploy manage-users
supabase functions deploy link-account
```

A plataforma disponibiliza `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` no ambiente server-side das Edge Functions. Configure somente `APP_URL` como secret da aplicação; não tente copiar chaves internas `SUPABASE_*` para o frontend nem para secrets customizados.

**Nunca** coloque `SUPABASE_SERVICE_ROLE_KEY` em `supabase-config.js`, no HTML ou em qualquer arquivo entregue ao navegador. A chave pode ignorar RLS e só deve existir no ambiente server-side da função.

## 4. Conectar o app

Edite `supabase-config.js` e preencha:

```js
window.FUTEBOL_ART_SUPABASE = {
  url: 'https://SEU-PROJETO.supabase.co',
  publishableKey: 'SUA_CHAVE_PUBLICA',
  siteUrl: 'https://seu-app.example'
};
```

A URL e a publishable key são usadas no navegador; a segurança dos dados depende das políticas RLS da migração. Hospede `outputs/` em um site HTTPS. Abrir `index.html` diretamente com `file://` mantém o modo local e não habilita login.

## 5. Dados existentes e sincronização

No primeiro login, o app pergunta se deseja importar os dados locais daquele navegador para a conta. Em navegador/dispositivo sem dados, a conta baixa seus próprios dados. Se o dispositivo tiver dados locais de outra conta, o app oferece baixar uma cópia de segurança antes de trocar para os dados remotos. Cada conta tem dados isolados.

O app grava os dados atuais em áreas JSON para preservar a estrutura já construída. Usuários comuns sincronizam perfil, tema, elenco e sorteio; o banco bloqueia para eles o Histórico e o Financeiro. OWNER e ADMIN têm essas áreas e podem administrar contas conforme seu nível. A aprovação e as mudanças de perfil são verificadas no servidor; existe proteção para manter pelo menos um OWNER.

**Vincular Conta** mescla jogadores, partidas salvas e movimentações financeiras aprovadas da conta escolhida na conta atual. Jogadores são reconhecidos pelo nome sem diferença de acentos/maiúsculas; partidas e transações são comparadas por suas informações registradas. O perfil e as preferências da conta de destino permanecem. O resultado atual do sorteio de origem só é copiado se a conta de destino ainda não tiver um resultado.

As alterações são enviadas em segundo plano e atualizações de outros dispositivos chegam pela assinatura Realtime. Se dois dispositivos alterarem a mesma área ao mesmo tempo, a última gravação substitui a anterior; mudanças em áreas diferentes não se sobrescrevem. Mantenha o projeto na região mais próxima dos usuários; a assinatura atual usa Postgres Changes, adequada ao volume inicial do app.

Faça backup do projeto e teste convites, recuperação de senha, importação inicial e uso simultâneo em dois dispositivos antes de publicar para usuários. A sincronização só pode ser confirmada depois que as credenciais reais e o projeto estiverem configurados.
