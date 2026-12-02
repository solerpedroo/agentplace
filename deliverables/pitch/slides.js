const slides = [...document.querySelectorAll(".slide")];
const pitchLength = slides.findIndex(slide => slide.classList.contains("appendix"));
const support = document.querySelector("#support");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const counter = document.querySelector("#counter");
const speaker = document.querySelector("#speaker");
const progress = document.querySelector("#progress");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let current = -1;
let lastPitchSlide = 0;
let slideAnimations = [];

function clearSlideTransition() {
  slideAnimations.forEach(animation => animation.cancel());
  slideAnimations = [];
  slides.forEach(slide => slide.classList.remove("outgoing"));
}

function transitionSlides(outgoing, incoming, direction) {
  clearSlideTransition();
  if (reduceMotion.matches) return;

  outgoing.classList.add("outgoing");
  const ease = "cubic-bezier(.22, .75, .25, 1)";
  const exit = outgoing.animate([
    { transform: "translateX(0)", opacity: 1 },
    { transform: `translateX(${direction * -4}%)`, opacity: 0 }
  ], { duration: 280, easing: ease });
  const enter = incoming.animate([
    { transform: `translateX(${direction * 5}%)`, opacity: 0 },
    { transform: "translateX(0)", opacity: 1 }
  ], { duration: 330, easing: ease });
  slideAnimations = [exit, enter];
  exit.addEventListener("finish", () => outgoing.classList.remove("outgoing"), { once: true });
}

function playScene(slide) {
  slide.classList.remove("scene-playing");
  // Flush the class change so an explicit replay restarts the CSS animations.
  void slide.offsetWidth;
  slide.classList.add("scene-playing");
  const video = slide.querySelector(".pitch-demo");
  if (video) {
    video.currentTime = 0;
    if (!reduceMotion.matches) video.play().catch(() => {});
  }
}

function replayCurrentScene() {
  playScene(slides[current]);
}

function showSlide(index) {
  const number = Math.max(0, Math.min(slides.length - 1, index));
  const previousIndex = current;
  current = number;
  slides.forEach((slide, position) => {
    const isCurrent = position === current;
    slide.classList.toggle("active", isCurrent);
    slide.inert = !isCurrent;
    if (!isCurrent) {
      slide.classList.remove("scene-playing");
      slide.querySelector(".pitch-demo")?.pause();
    }
  });
  if (previousIndex !== current) {
    if (previousIndex >= 0) {
      transitionSlides(slides[previousIndex], slides[current], Math.sign(current - previousIndex));
    }
    playScene(slides[current]);
  }
  const inSupport = slides[current].classList.contains("appendix");
  if (!inSupport) lastPitchSlide = current;
  progress.max = slides.length;
  progress.value = current + 1;
  previous.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  support.setAttribute("aria-pressed", String(inSupport));
  counter.textContent = `${current + 1} / ${slides.length}`;
  history.replaceState(null, "", `#${current + 1}`);
}

function readHash() {
  const number = Number(location.hash.slice(1));
  showSlide(Number.isInteger(number) ? number - 1 : 0);
}

function toggleSupport() {
  showSlide(slides[current].classList.contains("appendix") ? lastPitchSlide : pitchLength);
}

function toggleNotes() {
  if (speaker.open) {
    speaker.close();
    return;
  }
  const { name, time, note } = slides[current].dataset;
  document.querySelector("#cue").textContent = time ? `Entrada prevista · ${time}` : "Material de apoio";
  document.querySelector("#note-title").textContent = name;
  document.querySelector("#script").textContent = note;
  speaker.showModal();
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    document.body.classList.toggle("recording");
  }
}

previous.addEventListener("click", () => showSlide(current - 1));
next.addEventListener("click", () => showSlide(current + 1));
document.querySelector("#replay").addEventListener("click", replayCurrentScene);
support.addEventListener("click", toggleSupport);
document.querySelector("#notes").addEventListener("click", toggleNotes);
document.querySelector("#full").addEventListener("click", toggleFullscreen);
window.addEventListener("hashchange", readHash);
window.addEventListener("beforeprint", clearSlideTransition);
window.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key.toLowerCase();
  if (speaker.open && key !== "n") return;
  if (event.target instanceof HTMLVideoElement && [" ", "arrowleft", "arrowright"].includes(key)) return;
  if (event.target instanceof HTMLButtonElement && ["enter", " "].includes(key)) return;
  const navigation = { arrowright: current + 1, arrowleft: current - 1, pagedown: current + 1, pageup: current - 1, home: 0, end: slides.length - 1, " ": current + 1 };
  if (Object.hasOwn(navigation, key)) {
    event.preventDefault();
    showSlide(navigation[key]);
  }
  if (key === "f") toggleFullscreen();
  if (key === "n") toggleNotes();
  if (key === "a" && !event.repeat) toggleSupport();
  if (key === "r" && !event.repeat) replayCurrentScene();
  if (key === "escape") document.body.classList.remove("recording");
});
readHash();
