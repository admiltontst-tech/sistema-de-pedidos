import { getCashRegisterSummary } from "@/lib/queries";
import { CashRegisterPanel } from "@/components/cash-register-panel";

export const revalidate = 0;

export default async function CaixaPage() {
  const { open, totals, recentClosed } = await getCashRegisterSummary();

  return (
    <div>
      <h1 className="font-display text-xl text-heading mb-5">Caixa</h1>
      <CashRegisterPanel open={open} totals={totals} recentClosed={recentClosed} />
    </div>
  );
}
