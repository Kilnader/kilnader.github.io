import { mk, watch } from "./common.js";
import { YT_CHANNEL_ID } from "./config.js";

// Latest 3 uploads from the channel's public RSS feed (through rss2json, because browsers block YouTube's feed directly).
export async function loadVideos(sec, box) {
  if (!YT_CHANNEL_ID) return;
  let items = null;
  try { const c = JSON.parse(sessionStorage.getItem("kg-yt") || "null"); if (c && Date.now() - c.t < 3600000) items = c.i; } catch (e) {}
  if (!items) {
    try {
      const r = await fetch("https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent("https://www.youtube.com/feeds/videos.xml?channel_id=" + YT_CHANNEL_ID));
      const j = await r.json(); if (j.status !== "ok") return;
      items = j.items.slice(0, 3).map((x) => ({ id: (/v=([\w-]{11})/.exec(x.link) || [])[1], title: x.title }));
      try { sessionStorage.setItem("kg-yt", JSON.stringify({ t: Date.now(), i: items })); } catch (e) {}
    } catch (e) { return; }
  }
  items = items.filter((x) => x.id); if (!items.length) return;
  box.textContent = "";
  items.forEach((v, i) => {
    const a = mk("a", "vc rv"), im = document.createElement("img"), h = mk("h3", null, v.title);
    a.href = "https://www.youtube.com/watch?v=" + v.id; a.target = "_blank"; a.rel = "noopener"; a.style.transitionDelay = i * 90 + "ms";
    im.src = "https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg"; im.alt = ""; im.loading = "lazy"; h.dir = "auto";
    a.append(im, mk("span", "play", "▶"), h); box.append(a);
  });
  sec.hidden = false; watch();
}
