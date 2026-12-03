"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, Copy, Loader2 } from "lucide-react";
import { generatePixCode } from "@/app/pix-actions";

export function PixPaymentBox({ orderId, totalCents }: { orderId: string; totalCents: number }) {
  const [data, setData] = useState<{ payload: string; qrDataUrl: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    generatePixCode(totalCents, orderId).then(setData);
  }, [orderId, totalCents]);

  async function handleCopy() {
    if (!data) return;
    await navigator.clipboard.writeText(data.payload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 size={20} className="animate-spin text-muted" />
      </div>
    );
  }

  return (
    <div className="mt-4 pt-4 border-t border-border-soft flex flex-col items-center gap-3">
      <p className="text-muted text-sm">Escaneie o QR Code ou copie o código Pix abaixo:</p>
      <Image src={data.qrDataUrl} alt="QR Code Pix" width={180} height={180} unoptimized className="rounded-lg" />
      <button
        onClick={handleCopy}
        className="flex items-center justify-center gap-2 bg-accent text-accent-ink font-bold text-sm px-4 py-2.5 rounded-lg hover:brightness-95 transition w-full"
      >
        {copied ? <Check size={15} /> : <Copy size={15} />}
        {copied ? "Código copiado!" : "Copiar código Pix"}
      </button>
    </div>
  );
}
