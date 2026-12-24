(() => {
  const { TIBETAN_ALPHABET, PANTHEON, SUN_RA_DEITY, MANTRAS } = window.TIBET_DATA;

  const canvas = document.getElementById("thangkaCanvas");
  const ctx = canvas.getContext("2d");
  const statusText = document.getElementById("statusText");
  const blkInput = document.getElementById("blkInput");

  const W = canvas.width;
  const H = canvas.height;

  let viewMode = "live";
  let liveState = {
    block: null,
    traits: null,
    cells: [],
    releasedCount: 0,
    buildStart: 0,
    title: ""
  };
  let previewState = {
    block: null,
    traits: null,
    cells: [],
    buildStart: 0,
    title: ""
  };

  function hashBytesFromHex(hexStr, fallbackNum) {
    const clean = (hexStr || "").replace(/[^0-9a-f]/gi, "");
    const out = new Uint8Array(32);
    if (clean.length >= 64) {
      for (let i = 0; i < 32; i++) out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
      return out;
    }
    let s = (fallbackNum ^ 0x9e3779b9) >>> 0;
    for (let i = 0; i < 32; i++) {
      s = (Math.imul(s ^ (i + 17), 2654435761)) >>> 0;
      out[i] = (s >>> 24) & 0xff;
    }
    return out;
  }

  function paintFramedCanvas(img, t) {
    const ref = document.createElement("canvas");
    ref.width = W;
    ref.height = H;
    const rctx = ref.getContext("2d");

    const brocades = [
      { outer: "#0d3b42", inner: "#165c63", trim: "#f2c14e" },
      { outer: "#4a1017", inner: "#102442", trim: "#ffd97d" },
      { outer: "#122b49", inner: "#0e4d52", trim: "#f7cf68" },
      { outer: "#3d220c", inner: "#133c42", trim: "#ffe082" },
      { outer: "#143829", inner: "#0f2942", trim: "#f2c14e" }
    ];
    const pal = brocades[(t.height + t.primary) % brocades.length];

    rctx.fillStyle = pal.outer;
    rctx.fillRect(0, 0, W, H);
    rctx.strokeStyle = pal.trim;
    rctx.lineWidth = 8;
    rctx.strokeRect(22, 22, W - 44, H - 44);

    rctx.fillStyle = pal.inner;
    rctx.fillRect(60, 60, W - 120, H - 120);
    rctx.strokeStyle = pal.trim;
    rctx.lineWidth = 3;
    rctx.strokeRect(60, 60, W - 120, H - 120);

    if (img) {
      rctx.drawImage(img, 84, 88, W - 168, H - 196);
    } else {
      const grad = rctx.createLinearGradient(0, 88, 0, H - 108);
      grad.addColorStop(0, `hsl(${t.primary}, 65%, 18%)`);
      grad.addColorStop(1, `hsl(${t.accent}, 55%, 14%)`);
      rctx.fillStyle = grad;
      rctx.fillRect(84, 88, W - 168, H - 196);
    }

    rctx.fillStyle = "rgba(12, 8, 6, 0.72)";
    rctx.fillRect(84, H - 104, W - 168, 44);
    rctx.fillStyle = "#ffe082";
    rctx.font = "bold 24px serif";
    rctx.textAlign = "center";
    rctx.fillText(t.mantra, W * 0.5, H - 75);

    return ref;
  }

  function buildFallingBlockCells(sharpCanvas, bytes, isLiveTarget) {
    const cells = [];
    const cellSize = 20;
    const cols = Math.floor(W / cellSize);
    const rows = Math.floor(H / cellSize);
    const sctx = sharpCanvas.getContext("2d");
    let data = null;
    try { data = sctx.getImageData(0, 0, W, H).data; } catch (_) { data = null; }

    let rng = ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0;
    const nextRand = () => {
      rng = (Math.imul(rng ^ 0x9e3779b9, 1664525) + 1013904223) >>> 0;
      return rng / 4294967296;
    };

    for (let row = rows - 1; row >= 0; row--) {
      const rowCells = [];
      for (let col = 0; col < cols; col++) {
        const tx = col * cellSize;
        const ty = row * cellSize;
        const cx = Math.min(W - 1, tx + (cellSize >> 1));
        const cy = Math.min(H - 1, ty + (cellSize >> 1));
        const idx = (cy * W + cx) * 4;
        const r = data ? data[idx] : 212;
        const g = data ? data[idx + 1] : 168;
        const b = data ? data[idx + 2] : 78;

        rowCells.push({
          tx, ty,
          startX: tx + (nextRand() - 0.5) * 90,
          startY: -60 - nextRand() * 200,
          releaseTime: isLiveTarget ? Infinity : ((rows - row) * 0.20 + nextRand() * 1.10),
          size: cellSize,
          blockColor: `rgb(${r},${g},${b})`,
          glyph: TIBETAN_ALPHABET[Math.floor(nextRand() * TIBETAN_ALPHABET.length)]
        });
      }
      for (let i = rowCells.length - 1; i > 0; i--) {
        const j = Math.floor(nextRand() * (i + 1));
        [rowCells[i], rowCells[j]] = [rowCells[j], rowCells[i]];
      }
      cells.push(...rowCells);
    }
    return cells;
  }
  function updateStatusBar() {
    if (viewMode === "live" && liveState.block !== null) {
      const total = liveState.cells.length || 1;
      const pct = Math.min(100, Math.round((liveState.releasedCount / total) * 100));
      statusText.textContent = `[LIVE] Block #${liveState.block} (${pct}% tx built) | ${liveState.title}`;
    } else if (viewMode === "preview" && previewState.block !== null) {
      const livePct = liveState.cells.length
        ? Math.min(100, Math.round((liveState.releasedCount / liveState.cells.length) * 100))
        : 0;
      statusText.textContent = `[PREVIEW] Bitmap #${previewState.block} | ${previewState.title} (Live #${liveState.block || "..."} at ${livePct}%)`;
    }
  }

  function releaseLiveTransactions(count) {
    if (!liveState.cells.length) return;
    const nowSec = (performance.now() - liveState.buildStart) * 0.001;
    const end = Math.min(liveState.cells.length, liveState.releasedCount + count);
    for (let i = liveState.releasedCount; i < end; i++) {
      liveState.cells[i].releaseTime = nowSec + (i - liveState.releasedCount) * 0.03;
    }
    liveState.releasedCount = end;
    updateStatusBar();
  }

  async function prepareBlockState(height, hashHex, isLiveTarget, initialRatio = 0.02) {
    const bytes = hashBytesFromHex(hashHex, height);
    const isSunRa = (bytes[0] === 0x00) || (height % 108 === 0);
    const deity = isSunRa ? SUN_RA_DEITY : PANTHEON[bytes[0] % PANTHEON.length];
    const mantra = MANTRAS[bytes[1] % MANTRAS.length];
    const primary = isSunRa ? 44 : (deity.hue + (bytes[2] % 20) - 10 + 360) % 360;
    const accent = isSunRa ? 282 : (deity.accent + (bytes[3] % 20) - 10 + 360) % 360;

    const traits = { height, deity, mantra, primary, accent, sharpCanvas: null };
    if ((isLiveTarget && viewMode === "live") || (!isLiveTarget && viewMode === "preview")) {
      statusText.textContent = `Block #${height} | Artist AI Oracle selecting Thangka...`;
    }

    let oraclePick = (isLiveTarget && window.THANGKA_ORACLE) ? window.THANGKA_ORACLE.consumeStaged() : null;
    if (!oraclePick && window.THANGKA_ORACLE) {
      try {
        oraclePick = await window.THANGKA_ORACLE.fetchMuseumThangkaForSeed(bytes[0], bytes[1], height);
      } catch (_) {}
    }

    const sharpCanvas = paintFramedCanvas(oraclePick ? oraclePick.img : null, traits);
    traits.sharpCanvas = sharpCanvas;
    const cells = buildFallingBlockCells(sharpCanvas, bytes, isLiveTarget);
    const title = oraclePick ? oraclePick.title.slice(0, 34) : deity.name;

    if (isLiveTarget) {
      liveState = {
        block: height,
        traits,
        cells,
        releasedCount: 0,
        buildStart: performance.now(),
        title
      };
      releaseLiveTransactions(Math.max(1, Math.floor(cells.length * initialRatio)));
      if (window.THANGKA_ORACLE) {
        window.THANGKA_ORACLE.preStageNext((bytes[0] + 7) % 256, (bytes[1] + 13) % 256, height + 1);
      }
    } else {
      previewState = {
        block: height,
        traits,
        cells,
        buildStart: performance.now(),
        title
      };
      updateStatusBar();
    }
  }

  async function loadBlock(height, isLiveTarget, initialRatio = 0.02) {
    try {
      const hRes = await fetch("https://" + "mempool.space" + "/api/block-height/" + height);
      const hashHex = (await hRes.text()).trim();
      let ratio = initialRatio;
      if (isLiveTarget && liveState.block === null && hashHex.length === 64) {
        try {
          const bRes = await fetch("https://" + "mempool.space" + "/api/block/" + hashHex);
          const bJson = await bRes.json();
          const elapsed = Math.max(0, Math.floor(Date.now() / 1000) - (bJson.timestamp || 0));
          ratio = Math.min(0.75, Math.max(0.02, elapsed / 600));
        } catch (_) {}
      }
      await prepareBlockState(height, hashHex, isLiveTarget, ratio);
    } catch (_) {
      await prepareBlockState(height, "", isLiveTarget, initialRatio);
    }
  }

  async function pollTip() {
    try {
      const res = await fetch("https://" + "mempool.space" + "/api/blocks/tip/height");
      const tip = parseInt((await res.text()).trim(), 10);
      if (!Number.isNaN(tip) && tip !== liveState.block) {
        const prevBlock = liveState.block;
        liveState.block = tip;
        if (prevBlock !== null && liveState.cells.length) {
          releaseLiveTransactions(liveState.cells.length);
          setTimeout(() => loadBlock(tip, true, 0.02), 5000);
        } else {
          await loadBlock(tip, true, 0.02);
        }
      }
    } catch (_) {
      if (liveState.block === null) await loadBlock(420203, true, 0.02);
    }
  }

  function connectLiveMempool() {
    try {
      const ws = new WebSocket("wss://" + "mempool.space" + "/api/v1/ws");
      ws.onopen = () => {
        ws.send(JSON.stringify({ action: "want", data: ["blocks", "mempool-blocks", "stats"] }));
        ws._ping = setInterval(() => {
          if (ws.readyState === 1) ws.send(JSON.stringify({ action: "ping" }));
        }, 25000);
      };
      ws.onmessage = (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.mempoolInfo || msg.da || msg["mempool-blocks"]) {
          releaseLiveTransactions(12);
        }
        if (msg.block && msg.block.height !== liveState.block) {
          const nextTip = msg.block.height;
          liveState.block = nextTip;
          releaseLiveTransactions(liveState.cells.length);
          setTimeout(() => loadBlock(nextTip, true, 0.02), 5000);
        }
      };
      ws.onclose = () => {
        clearInterval(ws._ping);
        setTimeout(connectLiveMempool, 3000);
      };
    } catch (_) {}
  }
  function renderFrame(now) {
    ctx.fillStyle = "#080605";
    ctx.fillRect(0, 0, W, H);

    const active = viewMode === "live" ? liveState : previewState;
    if (active && active.traits && active.cells.length) {
      const elapsed = (now - active.buildStart) * 0.001;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "bold 13px serif";

      for (let i = 0; i < active.cells.length; i++) {
        const c = active.cells[i];
        if (elapsed < c.releaseTime) continue;
        const tLocal = Math.max(0, Math.min(1, (elapsed - c.releaseTime) / 2.20));
        if (tLocal <= 0.01) continue;

        const ease = 1 - Math.pow(1 - tLocal, 3);
        const cx = c.startX + (c.tx - c.startX) * ease;
        const cy = c.startY + (c.ty - c.startY) * ease;

        if (ease < 0.96) {
          ctx.fillStyle = c.blockColor;
          ctx.fillRect(cx, cy, c.size - 1, c.size - 1);
          ctx.strokeStyle = "rgba(255, 224, 130, 0.75)";
          ctx.strokeRect(cx, cy, c.size - 1, c.size - 1);
          ctx.fillStyle = "#fff8dc";
          ctx.fillText(c.glyph, cx + c.size * 0.5, cy + c.size * 0.5);
        } else if (active.traits.sharpCanvas) {
          ctx.drawImage(active.traits.sharpCanvas, c.tx, c.ty, c.size, c.size, c.tx, c.ty, c.size, c.size);
        }
      }
    }

    requestAnimationFrame(renderFrame);
  }

  const triggerCustomBlock = () => {
    let val = parseInt(blkInput.value.trim(), 10);
    if (Number.isNaN(val) || val < 0) {
      val = Math.floor(Math.random() * 880000);
      blkInput.value = val;
    }
    viewMode = "preview";
    loadBlock(val, false);
  };
  document.getElementById("loadBtn").addEventListener("click", triggerCustomBlock);
  blkInput.addEventListener("change", triggerCustomBlock);
  blkInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") triggerCustomBlock();
  });

  document.getElementById("liveBtn").addEventListener("click", () => {
    viewMode = "live";
    updateStatusBar();
    if (liveState.block === null) pollTip();
  });

  document.getElementById("repaintBtn").addEventListener("click", () => {
    if (viewMode === "preview" && previewState.cells.length) {
      previewState.buildStart = performance.now();
    } else if (viewMode === "live" && liveState.cells.length) {
      const keep = liveState.releasedCount;
      liveState.buildStart = performance.now();
      liveState.cells.forEach((c) => { c.releaseTime = Infinity; });
      liveState.releasedCount = 0;
      releaseLiveTransactions(keep);
    }
  });

  document.getElementById("savePngBtn").addEventListener("click", () => {
    const active = viewMode === "live" ? liveState : previewState;
    if (!active || !active.traits) return;
    const a = document.createElement("a");
    a.download = `bitmap_of_tibet_${active.traits.height}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  });

  connectLiveMempool();
  pollTip();
  setInterval(pollTip, 15000);
  let completeWaitTicks = 0;
  setInterval(() => {
    if (!liveState.cells.length) return;
    if (liveState.releasedCount < liveState.cells.length) {
      completeWaitTicks = 0;
      releaseLiveTransactions(14);
    } else {
      completeWaitTicks++;
      if (completeWaitTicks >= 20 && liveState.block !== null) {
        completeWaitTicks = 0;
        prepareBlockState(liveState.block + 1, "", true, 0.02);
      }
    }
  }, 1500);
  requestAnimationFrame(renderFrame);
})();

