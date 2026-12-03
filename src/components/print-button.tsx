"use client";

import { useSyncExternalStore } from "react";
import { Printer } from "lucide-react";

// Dentro do app instalado na tela inicial (modo "standalone"), o navegador
// não tem a interface de impressão e window.print() não faz nada — nem no
// iPhone, nem em boa parte dos Androids. A saída é abrir a mesma página no
// navegador normal, que tem a função de impressão de verdade.
function noopSubscribe() {
  return () => {};
}

function getStandaloneSnapshot() {
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
}

function getServerSnapshot() {
  return false;
}

export function PrintButton() {
  const standalone = useSyncExternalStore(noopSubscribe, getStandaloneSnapshot, getServerSnapshot);

  if (standalone) {
    return (
      <div className="print:hidden flex flex-col items-center gap-2 text-center">
        <p className="text-muted text-xs max-w-[280px]">
          Dentro do app instalado não dá pra imprimir direto. Toque abaixo pra abrir essa comanda
          no navegador normal e imprimir de lá.
        </p>
        <a
          href={typeof window !== "undefined" ? window.location.href : "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-accent text-accent-ink font-bold text-sm px-5 py-2.5 rounded-lg hover:brightness-95 transition"
        >
          <Printer size={16} />
          Abrir no navegador
        </a>
      </div>
    );
  }

  return (
    <button
      onClick={() => window.print()}
      className="print:hidden flex items-center gap-2 bg-accent text-accent-ink font-bold text-sm px-5 py-2.5 rounded-lg hover:brightness-95 transition"
    >
      <Printer size={16} />
      Imprimir
    </button>
  );
}
