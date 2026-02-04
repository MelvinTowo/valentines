document.addEventListener("DOMContentLoaded", () => {
  const yesButton = document.getElementById("yesButton");
  const noButton = document.getElementById("noButton");
  const container = document.querySelector(".container");
  const celebration = document.getElementById("celebration");
  const valentineImage = document.getElementById("valentineImage");
  const confettiCanvas = document.getElementById("confettiCanvas");

  // ---- NO BUTTON: run away on hover ----
  const boundsPadding = 20;

  function moveNoButton(ev) {
    const rect = noButton.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    const mouseX = ev.clientX;
    const mouseY = ev.clientY;

    const offsetX = rect.left + rect.width / 2 - mouseX;
    const offsetY = rect.top + rect.height / 2 - mouseY;

    let newLeft = rect.left + offsetX * 0.7;
    let newTop = rect.top + offsetY * 0.7;

    const minX = containerRect.left + boundsPadding;
    const maxX = containerRect.right - rect.width - boundsPadding;
    const minY = containerRect.top + boundsPadding;
    const maxY = containerRect.bottom - rect.height - boundsPadding;

    newLeft = Math.min(Math.max(newLeft, minX), maxX);
    newTop = Math.min(Math.max(newTop, minY), maxY);

    // Convert from viewport coordinates to container-relative coordinates
    const relativeLeft = newLeft - containerRect.left;
    const relativeTop = newTop - containerRect.top;

    noButton.style.position = "absolute";
    noButton.style.left = `${relativeLeft}px`;
    noButton.style.top = `${relativeTop}px`;
  }

  noButton.addEventListener("mouseenter", moveNoButton);

  // Also move away if cursor gets very close (for slower approaches)
  noButton.addEventListener("mousemove", (ev) => {
    const rect = noButton.getBoundingClientRect();
    const proximity = 40;
    if (
      ev.clientX > rect.left - proximity &&
      ev.clientX < rect.right + proximity &&
      ev.clientY > rect.top - proximity &&
      ev.clientY < rect.bottom + proximity
    ) {
      moveNoButton(ev);
    }
  });

  // If the user actually tries to press "No" (click/tap),
  // move it away instead of letting the click go through.
  function handleNoAttempt(ev) {
    const point = ev.touches && ev.touches[0] ? ev.touches[0] : ev;
    ev.preventDefault();
    ev.stopPropagation();
    moveNoButton(point);
  }

  ["pointerdown", "mousedown", "touchstart"].forEach((type) => {
    noButton.addEventListener(type, handleNoAttempt, { passive: false });
  });

  // ---- YES BUTTON: show celebration and confetti ----
  yesButton.addEventListener("click", () => {
    celebration.classList.remove("hidden");

    // Set the image source if you add a file later, e.g. "photo.jpg"
    // Just replace this with your actual filename placed next to index.html.
    valentineImage.src = "ughh.jpg";

    launchConfetti();
  });

  // ---- Confetti implementation (simple, no external libs) ----
  const ctx = confettiCanvas.getContext("2d");
  let confettiPieces = [];
  let animationFrameId;

  function resizeCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function createConfettiPiece() {
    const colors = ["#ffb3c6", "#ff4d6d", "#f9c74f", "#90be6d", "#577590"]; 
    return {
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * -confettiCanvas.height,
      size: 5 + Math.random() * 6,
      speedY: 2 + Math.random() * 4,
      speedX: -1 + Math.random() * 2,
      rotation: Math.random() * 360,
      rotationSpeed: -6 + Math.random() * 12,
      color: colors[Math.floor(Math.random() * colors.length)],
    };
  }

  function populateConfetti(count) {
    confettiPieces = [];
    for (let i = 0; i < count; i++) {
      confettiPieces.push(createConfettiPiece());
    }
  }

  function updateConfetti() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    confettiPieces.forEach((p) => {
      p.x += p.speedX;
      p.y += p.speedY;
      p.rotation += p.rotationSpeed;

      if (p.y > confettiCanvas.height + 20) {
        p.y = -20;
        p.x = Math.random() * confettiCanvas.width;
      }
    });

    drawConfetti();
    animationFrameId = requestAnimationFrame(updateConfetti);
  }

  function drawConfetti() {
    confettiPieces.forEach((p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.4);
      ctx.restore();
    });
  }

  function launchConfetti() {
    populateConfetti(220);
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    updateConfetti();

    // Let confetti run for a while, then slowly stop
    setTimeout(() => {
      const fadeInterval = setInterval(() => {
        confettiPieces = confettiPieces.filter(() => Math.random() > 0.06);
        if (confettiPieces.length === 0) {
          clearInterval(fadeInterval);
          ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
          if (animationFrameId) cancelAnimationFrame(animationFrameId);
        }
      }, 120);
    }, 2800);
  }
});
