"use client";

import { useState, useSyncExternalStore } from "react";
import { Printer, Copy, Check } from "lucide-react";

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

// Um <a target="_blank"> normal, de dentro do app instalado no Android
// (WebAPK), costuma abrir só dentro do próprio shell do app — não escapa pra
// uma aba de Chrome de verdade. Um "intent" do Android força a abertura no
// Chrome; o browser_fallback_url garante que, se o Chrome não existir no
// aparelho, o Android abre o link no navegador padrão em vez de travar.
function buildAndroidChromeIntent(url: string) {
  const { host, pathname, search } = new URL(url);
  return `intent://${host}${pathname}${search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end`;
}

// No iOS, um app instalado na tela inicial roda numa sandbox que não
// consegue abrir uma aba/janela do Safari por JS nenhum — testado: nem
// window.open, nem <a target="_blank">, nem o esquema não-documentado
// "x-safari-https://" (que só pisca uma tela branca e volta pro app). A
// única saída confiável é copiar o link e o próprio usuário colar no Safari.
function isIosDevice() {
  if (typeof navigator === "undefined") return false;
  const isAppleTouch = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isIpadOs13Plus = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return isAppleTouch || isIpadOs13Plus;
}

function PrintStandaloneFallback() {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? window.location.href : "";
  const isAndroid = typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent);
  const isIos = isIosDevice();

  function openInBrowser() {
    if (isAndroid) {
      window.location.href = buildAndroidChromeIntent(url);
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (isIos) {
    return (
      <div className="print:hidden flex flex-col items-center gap-2 text-center">
        <p className="text-muted text-xs max-w-[280px]">
          O iPhone não deixa abrir o Safari direto de dentro do app instalado. Toque abaixo pra
          copiar o link, depois abra o Safari e cole na barra de endereço pra imprimir.
        </p>
        <button
          onClick={copyLink}
          className="flex items-center gap-2 bg-accent text-accent-ink font-bold text-sm px-5 py-2.5 rounded-lg hover:brightness-95 transition"
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? "Link copiado!" : "Copiar link"}
        </button>
      </div>
    );
  }

  return (
    <div className="print:hidden flex flex-col items-center gap-2 text-center">
      <p className="text-muted text-xs max-w-[280px]">
        Dentro do app instalado não dá pra imprimir direto. Toque abaixo pra abrir essa comanda
        no navegador normal e imprimir de lá.
      </p>
      <button
        onClick={openInBrowser}
        className="flex items-center gap-2 bg-accent text-accent-ink font-bold text-sm px-5 py-2.5 rounded-lg hover:brightness-95 transition"
      >
        <Printer size={16} />
        Abrir no navegador
      </button>
      <button onClick={copyLink} className="flex items-center gap-1.5 text-xs text-muted underline">
        {copied ? <Check size={14} /> : <Copy size={14} />}
        {copied ? "Link copiado!" : "Não abriu? Copiar o link"}
      </button>
    </div>
  );
}

export function PrintButton() {
  const standalone = useSyncExternalStore(noopSubscribe, getStandaloneSnapshot, getServerSnapshot);

  if (standalone) {
    return <PrintStandaloneFallback />;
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
