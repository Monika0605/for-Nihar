{
  // ---------- Change these ----------
  const BIRTHDAY = new Date(2027, 0, 4);          // 4 January 2027 (months start at 0)
  const WEDDING = new Date(2027, 2, 11, 0, 0, 0); // 11 March 2027, midnight: add the muhurat time if you like
  const NOTES = [
    ["…you miss me", "Look at the sky. I'm under the same one, missing you right back."],
    ["…you had a bad day", "Call me. You don't have to talk, I'll just stay on the line."],
    ["…you can't sleep", "Imagine our home: your side, my side, and me taking both."],
    ["…we had a fight", "I'm still on your team. Come back, let's fix it together."],
    ["…you doubt yourself", "I chose you from all this distance. That's how sure I am of you."],
    ["…you want to smile", "Soon you'll share your blanket, your fries and your whole life with me."]
  ];

  const $ = id => document.getElementById(id);
  const DAY = 864e5;

  // ---------- Birthday line ----------
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const left = Math.round((BIRTHDAY - today) / DAY);
  $("birthdayNote").textContent =
    left > 1 ? `${left} days to 4 January, your day` :
    left === 1 ? "Your birthday is tomorrow" :
    left === 0 ? "4 January. It's your day!" : "4 January, your day";

  // ---------- Months of distance completed ----------
  const months = (now.getFullYear() - 2024) * 12 + now.getMonth() - 10;
  const done = Math.max(0, Math.min(28, months));
  $("road").value = done;
  $("roadText").textContent = done < 28 ? `${done} of 28 months done` : "All 28 months done. We made it";

  // ---------- Open when cards ----------
  NOTES.forEach(([title, text]) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "card";
    card.setAttribute("aria-pressed", "false");
    const inner = document.createElement("span");
    inner.className = "inner";
    const a = document.createElement("span");
    a.className = "face a";
    a.textContent = title;
    const b = document.createElement("span");
    b.className = "face b";
    b.textContent = text;
    b.setAttribute("aria-hidden", "true");
    inner.append(a, b);
    card.append(inner);
    card.addEventListener("click", () => {
      const on = card.classList.toggle("on");
      card.setAttribute("aria-pressed", on);
      a.setAttribute("aria-hidden", on);
      b.setAttribute("aria-hidden", !on);
    });
    $("cards").append(card);
  });

  // ---------- Confetti (colours come from style.css) ----------
  const canvas = $("confetti"), ctx = canvas.getContext("2d");
  const css = getComputedStyle(document.documentElement);
  const colours = ["--rani", "--marigold", "--teal", "--sky-top", "--sun"].map(v => css.getPropertyValue(v).trim());
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let bits = [], running = false;

  function burst() {
    if (calm.matches) return;
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    for (let i = 0; i < 150; i++) {
      bits.push({
        x: innerWidth / 2, y: innerHeight * 0.6,
        vx: (Math.random() - 0.5) * innerWidth / 45, vy: -6 - Math.random() * 13,
        size: 6 + Math.random() * 8, turn: Math.random() * 6, spin: (Math.random() - 0.5) * 0.3,
        colour: colours[i % colours.length], heart: i % 3 === 0
      });
    }
    if (!running) { running = true; requestAnimationFrame(draw); }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    bits = bits.filter(p => p.y < canvas.height + 30);
    for (const p of bits) {
      p.vy += 0.28; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.turn += p.spin;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.turn);
      ctx.fillStyle = p.colour;
      if (p.heart) {
        const s = p.size;
        ctx.beginPath();
        ctx.moveTo(0, s);
        ctx.bezierCurveTo(-s * 1.6, -s * 0.2, -s * 0.6, -s * 1.2, 0, -s * 0.4);
        ctx.bezierCurveTo(s * 0.6, -s * 1.2, s * 1.6, -s * 0.2, 0, s);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }
      ctx.restore();
    }
    if (bits.length) requestAnimationFrame(draw);
    else running = false;
  }

  // ---------- Cake ----------
  $("blow").addEventListener("click", () => {
    const out = $("cakeArt").classList.toggle("out");
    $("blow").textContent = out ? "Light them again" : "Blow out the candles";
    $("wish").textContent = out ? "Wish sent. I hope it's the same as mine." : "";
    if (out) burst();
  });

  // ---------- Letter popup ----------
  const envelope = $("envelope"), paper = $("paper");
  envelope.addEventListener("click", () => {
    if (envelope.classList.contains("open")) return;
    envelope.classList.add("open");
    burst();
    setTimeout(() => { paper.showModal(); paper.scrollTop = 0; }, calm.matches ? 0 : 750);
  });
  $("closeLetter").addEventListener("click", () => paper.close());
  paper.addEventListener("click", e => { if (e.target === paper) paper.close(); }); // tap outside
  paper.addEventListener("close", () => envelope.classList.remove("open"));

  // ---------- Wedding countdown ----------
  $("yes").addEventListener("click", burst);
  function tick() {
    const s = Math.max(0, Math.floor((WEDDING - new Date()) / 1000));
    $("cd").textContent = Math.floor(s / 86400);
    $("ch").textContent = Math.floor(s / 3600) % 24;
    $("cm").textContent = Math.floor(s / 60) % 60;
    $("cs").textContent = s % 60;
    if (s === 0) {
      $("weddingNote").textContent = "It's time. No more distance, only us.";
      clearInterval(timer);
    }
  }
  const timer = setInterval(tick, 1000);
  tick();
}
