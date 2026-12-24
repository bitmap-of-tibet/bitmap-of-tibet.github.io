window.THANGKA_ORACLE = (() => {
  const ORACLE_QUERIES = [
    "Tibetan thangka painting",
    "thangka Buddhist deity",
    "Tibetan mandala painting",
    "Nepalese thangka painting",
    "Himalayan thangka art"
  ];

  let stagedImage = null;
  let stagedTitle = "";
  let lastPickedTitle = "";

  async function fetchMuseumThangkaForSeed(seedByte, secondaryByte, blockHeight = 0) {
    const queryIdx = (seedByte + blockHeight) % ORACLE_QUERIES.length;
    const query = ORACLE_QUERIES[queryIdx];
    const params = new URLSearchParams({
      action: "query",
      generator: "search",
      gsrsearch: query + " -monk -monks -festival -visitor filetype:bitmap",
      gsrnamespace: "6",
      gsrlimit: "100",
      prop: "imageinfo",
      iiprop: "url",
      iiurlwidth: "1000",
      format: "json",
      origin: "*"
    });
    const url = "https://" + "commons.wikimedia.org" + "/w/api.php?" + params.toString();

    const res = await fetch(url);
    const json = await res.json();
    const pages = json && json.query && json.query.pages ? Object.values(json.query.pages) : [];
    const valid = pages.filter((p) => p.imageinfo && p.imageinfo[0] && (p.imageinfo[0].thumburl || p.imageinfo[0].url));

    if (!valid.length) throw new Error("No oracle image returned");

    // Mix seedByte, secondaryByte, and blockHeight so every .bitmap block picks a unique Thangka
    let pickIdx = ((seedByte * 31) + (secondaryByte * 17) + blockHeight) % valid.length;
    if (valid.length > 1 && (valid[pickIdx].title || "") === lastPickedTitle) {
      pickIdx = (pickIdx + 1) % valid.length;
    }

    const chosen = valid[pickIdx];
    lastPickedTitle = chosen.title || "";
    const imgUrl = chosen.imageinfo[0].thumburl || chosen.imageinfo[0].url;
    const cleanTitle = lastPickedTitle.replace(/^File:/i, "").replace(/\.[^.]+$/, "");

    const imgRes = await fetch(imgUrl);
    const blob = await imgRes.blob();
    const objectUrl = URL.createObjectURL(blob);

    return await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve({ img, title: cleanTitle });
      };
      img.onerror = (e) => {
        URL.revokeObjectURL(objectUrl);
        reject(e);
      };
      img.src = objectUrl;
    });
  }

  async function preStageNext(nextSeedByte, nextSecondaryByte, nextHeight = 0) {
    try {
      const result = await fetchMuseumThangkaForSeed(nextSeedByte, nextSecondaryByte, nextHeight);
      stagedImage = result.img;
      stagedTitle = result.title;
      return stagedTitle;
    } catch (_) {
      return null;
    }
  }

  function consumeStaged() {
    if (!stagedImage) return null;
    const out = { img: stagedImage, title: stagedTitle };
    stagedImage = null;
    stagedTitle = "";
    return out;
  }

  return { fetchMuseumThangkaForSeed, preStageNext, consumeStaged };
})();
