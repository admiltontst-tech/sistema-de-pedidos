"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Wallet } from "lucide-react";
import { openCashRegister, closeCashRegister } from "@/app/admin/caixa-actions";
import { formatMoney } from "@/lib/money";
import type { CashRegister, CashRegisterTotals } from "@/lib/types";

const METHOD_LABELS: { key: keyof CashRegisterTotals; label: string }[] = [
  { key: "pix", label: "Pix" },
  { key: "dinheiro", label: "Dinheiro" },
  { key: "credito", label: "Crédito" },
  { key: "debito", label: "Débito" },
];

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function OpenCashRegisterForm() {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleOpen() {
    const cents = Math.round(parseFloat(amount.replace(",", ".") || "0") * 100);
    if (Number.isNaN(cents) || cents < 0) {
      setError("Informe um valor válido.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await openCashRegister(cents);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao abrir o caixa.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-3 max-w-md">
      <div className="flex items-center gap-2 text-heading font-bold">
        <Wallet size={18} />
        Caixa fechado
      </div>
      <p className="text-muted text-sm">
        Informe o valor inicial (o que já está na gaveta) pra abrir o caixa do dia.
      </p>
      <label className="text-[12.5px] font-bold text-muted uppercase">
        Valor inicial (R$)
        <input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0,00"
          inputMode="decimal"
          className="w-full mt-1.5 bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground"
        />
      </label>
      {error && <p className="text-[#B91C1C] text-sm">{error}</p>}
      <button
        onClick={handleOpen}
        disabled={saving}
        className="bg-accent text-accent-ink font-bold text-sm px-4 py-2.5 rounded-lg hover:brightness-95 transition disabled:opacity-70 flex items-center justify-center gap-2"
      >
        {saving && <Loader2 size={14} className="animate-spin" />}
        Abrir caixa
      </button>
    </div>
  );
}

function OpenCashRegisterView({ register, totals }: { register: CashRegister; totals: CashRegisterTotals }) {
  const router = useRouter();
  const [closing, setClosing] = useState(false);
  const [countedAmount, setCountedAmount] = useState("");
  const [saving, setSaving] = useState(false);

  const salesTotal = totals.pix + totals.dinheiro + totals.credito + totals.debito;
  const expectedCash = register.opening_amount_cents + totals.dinheiro;

  async function handleClose() {
    setSaving(true);
    try {
      const cents = countedAmount.trim()
        ? Math.round(parseFloat(countedAmount.replace(",", ".")) * 100)
        : null;
      await closeCashRegister(register.id, cents);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-4 max-w-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-heading font-bold">
          <Wallet size={18} />
          Caixa aberto
        </div>
        <span className="text-muted text-xs">desde {formatDateTime(register.opened_at)}</span>
      </div>

      <div className="text-muted text-sm">
        Valor inicial: <span className="font-semibold text-foreground">{formatMoney(register.opening_amount_cents)}</span>
      </div>

      <div className="flex flex-col gap-1.5 border-t border-border-soft pt-3">
        {METHOD_LABELS.map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between text-sm">
            <span className="text-muted">{label}</span>
            <span className="font-semibold text-foreground">{formatMoney(totals[key])}</span>
          </div>
        ))}
        <div className="flex items-center justify-between text-sm font-bold pt-1.5 border-t border-border-soft">
          <span>Total vendido</span>
          <span className="text-accent-dark">{formatMoney(salesTotal)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">Dinheiro esperado na gaveta</span>
          <span className="font-semibold text-foreground">{formatMoney(expectedCash)}</span>
        </div>
      </div>

      {!closing ? (
        <button
          onClick={() => setClosing(true)}
          className="border-[1.5px] border-border text-foreground font-bold text-sm py-2.5 rounded-lg hover:bg-chip transition"
        >
          Fechar caixa
        </button>
      ) : (
        <div className="flex flex-col gap-2 border-t border-border-soft pt-3">
          <label className="text-[12.5px] font-bold text-muted uppercase">
            Valor contado em dinheiro (opcional)
            <input
              value={countedAmount}
              onChange={(e) => setCountedAmount(e.target.value)}
              placeholder={`Esperado: ${formatMoney(expectedCash)}`}
              inputMode="decimal"
              className="w-full mt-1.5 bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground"
            />
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => setClosing(false)}
              className="flex-1 border-[1.5px] border-border text-foreground font-semibold text-sm py-2.5 rounded-lg"
            >
              Cancelar
            </button>
            <button
              onClick={handleClose}
              disabled={saving}
              className="flex-1 bg-accent text-accent-ink font-bold text-sm py-2.5 rounded-lg hover:brightness-95 transition disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              Confirmar fechamento
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function CashRegisterPanel({
  open,
  totals,
  recentClosed,
}: {
  open: CashRegister | null;
  totals: CashRegisterTotals;
  recentClosed: CashRegister[];
}) {
  return (
    <div className="flex flex-col gap-6">
      {open ? <OpenCashRegisterView register={open} totals={totals} /> : <OpenCashRegisterForm />}

      {recentClosed.length > 0 && (
        <div className="max-w-md">
          <h2 className="font-display text-base text-heading mb-3">Últimos caixas fechados</h2>
          <div className="bg-surface border border-border rounded-2xl divide-y divide-border-soft">
            {recentClosed.map((r) => (
              <div key={r.id} className="p-3.5 flex items-center justify-between text-sm">
                <div>
                  <div className="font-semibold text-foreground">{formatDateTime(r.opened_at)}</div>
                  <div className="text-muted text-xs">
                    Inicial {formatMoney(r.opening_amount_cents)}
                    {r.closing_amount_cents != null && ` · Contado ${formatMoney(r.closing_amount_cents)}`}
                  </div>
                </div>
                <span className="text-muted text-xs">
                  fechado {r.closed_at ? formatDateTime(r.closed_at) : ""}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
