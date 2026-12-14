import { mk, watch } from "./common.js";
import { YT_CHANNEL_ID } from "./config.js";

const FEED = "https://www.youtube.com/feeds/videos.xml?channel_id=" + YT_CHANNEL_ID;
async function viaJson() {
  const j = await (await fetch("https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(FEED))).json();
  if (j.status !== "ok") throw new Error("rss2json");
  return j.items.map((x) => ({ id: (/v=([\w-]{11})/.exec(x.link) || [])[1], title: x.title }));
}
async function viaProxy() {
  const x = new DOMParser().parseFromString(await (await fetch("https://api.allorigins.win/raw?url=" + encodeURIComponent(FEED))).text(), "text/xml");
  return [...x.getElementsByTagName("entry")].map((e) => ({ id: (e.getElementsByTagName("yt:videoId")[0] || {}).textContent, title: (e.getElementsByTagName("title")[0] || {}).textContent }));
}
// Latest 3 uploads, side by side. Tries two public feed readers (browsers can't read YouTube's feed directly).
export async function loadVideos(sec, box) {
  if (!YT_CHANNEL_ID) return;
  let items = [];
  try { const c = JSON.parse(sessionStorage.getItem("kg-yt3") || "null"); if (c && Date.now() - c.t < 3600000) items = c.i; } catch (e) {}
  if (items.length < 3) {
    for (const f of [viaJson, viaProxy]) {
      try { const r = (await f()).filter((x) => x.id); if (r.length > items.length) items = r; } catch (e) { console.error(e); }
      if (items.length >= 3) break;
    }
    items = items.slice(0, 3);
    try { if (items.length) sessionStorage.setItem("kg-yt3", JSON.stringify({ t: Date.now(), i: items })); } catch (e) {}
  }
  if (!items.length) return;
  box.textContent = "";
  items.forEach((v, i) => {
    const a = mk("a", "vc rv"), im = document.createElement("img"), h = mk("h3", null, v.title || "");
    a.href = "https://www.youtube.com/watch?v=" + v.id; a.target = "_blank"; a.rel = "noopener"; a.style.transitionDelay = i * 90 + "ms";
    im.src = "https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg"; im.alt = ""; im.loading = "lazy"; h.dir = "auto";
    a.append(im, mk("span", "play", "▶"), h); box.append(a);
  });
  sec.hidden = false; watch();
}
