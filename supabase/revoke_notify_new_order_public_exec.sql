-- A notify_new_order() é uma função de gatilho (trigger) e só pode ser
-- executada automaticamente quando um pedido novo é inserido — o Postgres já
-- bloqueia qualquer chamada direta a ela. Mesmo assim, por padrão toda função
-- nova ganha permissão de EXECUTE pra "PUBLIC" (o que inclui os papéis anon e
-- authenticated usados pela API pública). Essa migração remove essa permissão
-- desnecessária, já que o gatilho continua funcionando normalmente sem ela.
revoke execute on function public.notify_new_order() from public;
revoke execute on function public.notify_new_order() from anon, authenticated;
