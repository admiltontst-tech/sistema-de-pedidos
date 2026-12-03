-- Controle de caixa: abertura com valor inicial, soma automática das vendas
-- por forma de pagamento (Pix, Dinheiro, Crédito, Débito) e fechamento do
-- dia. Só o Administrador pode abrir/fechar (o garçom continua só fechando
-- contas de mesa/comanda normalmente). Rode no SQL Editor do Supabase.

create table if not exists cash_registers (
  id uuid primary key default gen_random_uuid(),
  opening_amount_cents int not null default 0,
  opened_at timestamptz not null default now(),
  opened_by uuid references auth.users(id),
  closed_at timestamptz,
  closed_by uuid references auth.users(id),
  closing_amount_cents int
);

-- Garante que só existe um caixa aberto por vez.
create unique index if not exists one_open_cash_register
  on cash_registers ((closed_at is null))
  where closed_at is null;

alter table cash_registers enable row level security;

create policy "cash_registers_admin_all" on cash_registers for all
  using (
    auth.role() = 'authenticated'
    and coalesce(auth.jwt() -> 'user_metadata' ->> 'role', 'admin') <> 'garcom'
  )
  with check (
    auth.role() = 'authenticated'
    and coalesce(auth.jwt() -> 'user_metadata' ->> 'role', 'admin') <> 'garcom'
  );

-- Cada pedido/conta fechada fica "carimbada" com o caixa que estava aberto
-- no momento do pagamento, pra somar certinho no relatório do caixa.
alter table orders add column if not exists cash_register_id uuid references cash_registers(id);
alter table tabs add column if not exists cash_register_id uuid references cash_registers(id);

-- Separa "Cartão" em Crédito e Débito pra bater com a maquininha de verdade.
-- Pedidos antigos continuam guardados como "cartao" (histórico real, não
-- precisa reescrever) — só os novos pedidos passam a usar "credito"/"debito".
alter table orders drop constraint if exists orders_payment_method_check;
alter table orders add constraint orders_payment_method_check
  check (payment_method in ('pix', 'dinheiro', 'cartao', 'credito', 'debito'));

alter table tabs drop constraint if exists tabs_payment_method_check;
alter table tabs add constraint tabs_payment_method_check
  check (payment_method in ('pix', 'dinheiro', 'cartao', 'credito', 'debito'));
