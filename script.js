"use strict";

(() => {
  // Um único relógio: muda de posição conforme o layout de referência.
  const clock = document.querySelector("#clock");
  const time = document.querySelector("#local-time");
  const mobileLayout = matchMedia("(max-width: 767px)");
  const desktopSlot = document.querySelector("#desktop-clock-slot");
  const mobileSlot = document.querySelector("#mobile-clock-slot");
  const timeFormatter = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  });
  function updateClock() {
    const value = timeFormatter.format(new Date());
    time.textContent = value;
    time.dateTime = value + "-03:00";
  }
  function placeClock() {
    (mobileLayout.matches ? mobileSlot : desktopSlot).append(clock);
  }
  placeClock();
  mobileLayout.addEventListener("change", placeClock);
  updateClock();
  setInterval(updateClock, 1000);

  // Filtro sem recriar ou duplicar os cards.
  const filters = [...document.querySelectorAll("[data-filter]")];
  const cards = [...document.querySelectorAll(".project-card")];
  const filterStatus = document.querySelector("#filter-status");
  filters.forEach(button => {
    button.addEventListener("click", () => {
      filters.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      const category = button.dataset.filter;
      let visibleCount = 0;
      cards.forEach(card => {
        card.hidden = category !== "all" && !card.dataset.categories.split(" ").includes(category);
        if (!card.hidden) visibleCount++;
      });
      filterStatus.textContent = visibleCount === 1 ? "1 projeto exibido." : visibleCount + " projetos exibidos.";
    });
  });

  // Lightbox nativo: o diálogo mantém o foco no modal e bloqueia a página.
  const dialog = document.querySelector("#image-lightbox");
  const image = document.querySelector("#lightbox-img");
  const title = document.querySelector("#lightbox-title");
  const meta = document.querySelector("#lightbox-meta");
  const status = document.querySelector("#lightbox-status");
  const previews = [...document.querySelectorAll(".preview")];
  const closeButton = document.querySelector("#lightbox-close");
  let current = 0;
  let previousFocus;
  function showPreview(index) {
    current = (index + previews.length) % previews.length;
    const trigger = previews[current];
    const previewImage = trigger.querySelector("img");
    // O mesmo arquivo local é usado na miniatura e na ampliação.
    image.src = previewImage.getAttribute("src");
    image.alt = previewImage.alt;
    title.textContent = trigger.dataset.title;
    meta.textContent = trigger.dataset.meta;
    status.textContent = "Projeto " + (current + 1) + " de " + previews.length + ": " + title.textContent;
  }
  previews.forEach((preview, index) => {
    preview.addEventListener("click", () => {
      previousFocus = preview;
      showPreview(index);
      dialog.showModal();
      document.body.style.overflow = "hidden";
      closeButton.focus();
    });
  });
  document.querySelector("#lightbox-prev").addEventListener("click", () => showPreview(current - 1));
  document.querySelector("#lightbox-next").addEventListener("click", () => showPreview(current + 1));
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showPreview(current + (event.key === "ArrowLeft" ? -1 : 1));
    }
    // Escape é tratado pelo próprio dialog.
  });
  let outsideStart = false;
  dialog.addEventListener("pointerdown", event => { outsideStart = event.target === dialog; });
  dialog.addEventListener("click", event => {
    if (outsideStart && event.target === dialog) dialog.close();
    outsideStart = false;
  });
  dialog.addEventListener("close", () => {
    document.body.style.overflow = "";
    previousFocus?.focus();
  });

  // Clipboard API com fallback para HTTP e file:// e confirmação apenas se copiado.
  const copyButton = document.querySelector("#copy-email-btn");
  const copyLabel = document.querySelector("#copy-email-label");
  const copyStatus = document.querySelector("#copy-status");
  const emailAddress = document.querySelector("#email-address");
  let resetTimer;
  function copyFallback(text) {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    Object.assign(field.style, { position: "fixed", left: "0", top: "0", opacity: "0" });
    document.body.append(field);
    field.select();
    field.setSelectionRange(0, text.length);
    let copied = false;
    try { copied = document.execCommand("copy"); }
    catch { /* O navegador pode bloquear a cópia. */ }
    finally { field.remove(); copyButton.focus(); }
    return copied;
  }
  copyButton.addEventListener("click", async () => {
    clearTimeout(resetTimer);
    const email = emailAddress.textContent.trim();
    let copied = false;
    if (navigator.clipboard?.writeText) {
      try { await navigator.clipboard.writeText(email); copied = true; }
      catch { copied = copyFallback(email); }
    } else copied = copyFallback(email);
    if (!copied) {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(emailAddress);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
    copyLabel.textContent = copied ? "E-mail copiado!" : "Selecione e copie";
    copyStatus.textContent = copied ? "Endereço de e-mail copiado." : "Não foi possível copiar automaticamente. O endereço foi selecionado para cópia manual.";
    resetTimer = setTimeout(() => { copyLabel.textContent = "Copiar e-mail"; }, 2400);
  });

  // Atualiza a navegação sem alterar a ordem do conteúdo.
  const navLinks = [...document.querySelectorAll(".site-header nav a")];
  navLinks.forEach(link => link.addEventListener("click", () => {
    navLinks.forEach(item => item.removeAttribute("aria-current"));
    link.setAttribute("aria-current", "location");
  }));
})();
