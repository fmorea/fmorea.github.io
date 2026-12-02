(() => {
  const header = document.querySelector("main > header");
  if (!header) throw new Error("Intestazione del laboratorio Fibra non trovata.");

  const openButton = document.createElement("button");
  openButton.className = "lesson-trigger";
  openButton.type = "button";
  openButton.textContent = "Lezioni e teoria";
  openButton.setAttribute("aria-haspopup", "dialog");
  header.append(openButton);

  const dialog = document.createElement("dialog");
  dialog.className = "lesson-dialog";
  dialog.setAttribute("aria-labelledby", "fiberLessonTitle");
  dialog.innerHTML = `
    <div class="lesson-dialog-layout">
      <div class="lesson-dialog-head">
        <h2 id="fiberLessonTitle">Lezioni e teoria della fibra ottica</h2>
        <button type="button" aria-label="Chiudi le lezioni">Chiudi ✕</button>
      </div>
      <iframe title="Lezione interattiva sulla fibra ottica"></iframe>
    </div>`;
  document.body.append(dialog);

  const closeButton = dialog.querySelector("button");
  const lessonFrame = dialog.querySelector("iframe");

  openButton.addEventListener("click", () => {
    if (!lessonFrame.hasAttribute("src")) lessonFrame.src = "lezione-fibra.html";
    dialog.showModal();
  });
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => openButton.focus());
})();
