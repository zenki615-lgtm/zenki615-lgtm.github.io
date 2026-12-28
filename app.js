// 縮圖先顯示，點了才載入 YouTube 播放器，頁面才不會一次載入幾十個播放器。
function thumb(id, vertical) {
  const img = document.createElement("img");
  img.alt = "";
  img.loading = "lazy";
  img.src = "https://i.ytimg.com/vi/" + id + (vertical ? "/oar2.jpg" : "/hqdefault.jpg");
  img.onerror = function () {
    img.onerror = null;
    img.src = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
  };
  return img;
}

function mountClip(el) {
  const id = el.dataset.id;
  const title = el.dataset.title || "";
  const vertical = el.classList.contains("v");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "play";
  btn.setAttribute("aria-label", "播放：" + title);
  btn.appendChild(thumb(id, vertical));
  const icon = document.createElement("span");
  icon.className = "play-icon";
  icon.setAttribute("aria-hidden", "true");
  btn.appendChild(icon);
  btn.addEventListener("click", function () {
    // 同時只播一支：把其他已開的播放器還原成縮圖
    document.querySelectorAll(".clip.on").forEach(function (other) {
      if (other !== el) { other.classList.remove("on"); other.innerHTML = ""; mountClip(other); }
    });
    const f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&playsinline=1&rel=0";
    f.title = title;
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    el.innerHTML = "";
    el.appendChild(f);
    el.classList.add("on");
  });
  el.appendChild(btn);
}

function card(item, vertical) {
  const fig = document.createElement("figure");
  fig.className = "card";
  const clip = document.createElement("div");
  clip.className = "clip " + (vertical ? "v" : "h");
  clip.dataset.id = item.id;
  clip.dataset.title = item.title;
  fig.appendChild(clip);
  const cap = document.createElement("figcaption");
  const t = document.createElement("span");
  t.className = "card-title";
  t.textContent = item.title;
  const m = document.createElement("span");
  m.className = "card-meta";
  m.textContent = (item.tag || "") + (item.tag && item.views ? "　" : "") + (item.views ? "觀看 " + item.views : "");
  cap.appendChild(t);
  cap.appendChild(m);
  fig.appendChild(cap);
  return fig;
}

function fill(targetId, list, vertical) {
  const box = document.getElementById(targetId);
  list.forEach(function (it) { box.appendChild(card(it, vertical)); });
}

fill("rail-products", PRODUCTS, true);
fill("grid-music", MUSIC_SHORT.slice(0, 4), true);
fill("grid-reports", REPORTS, false);
fill("grid-drama", DRAMA, false);

const rank = document.getElementById("rank-hits");
HITS.forEach(function (it) {
  const li = document.createElement("li");
  const clip = document.createElement("div");
  clip.className = "clip v";
  clip.dataset.id = it.id;
  clip.dataset.title = it.title;
  const txt = document.createElement("div");
  txt.className = "rank-txt";
  const v = document.createElement("span");
  v.className = "rank-views";
  v.textContent = it.views;
  const u = document.createElement("span");
  u.className = "rank-unit";
  u.textContent = "次觀看";
  const t = document.createElement("span");
  t.className = "rank-title";
  t.textContent = it.title;
  txt.appendChild(v); txt.appendChild(u); txt.appendChild(t);
  li.appendChild(clip);
  li.appendChild(txt);
  rank.appendChild(li);
});

const chTop = document.getElementById("ch-top");
CH_TOP.forEach(function (ch) {
  const group = document.createElement("div");
  group.className = "chtop-group";
  const name = document.createElement("h4");
  name.textContent = ch.channel;
  group.appendChild(name);
  const row = document.createElement("div");
  row.className = "chtop-row";
  ch.items.forEach(function (it, i) {
    const c = card({ id: it.id, title: it.title, tag: "第 " + (i + 1) + " 名", views: it.views }, true);
    row.appendChild(c);
  });
  group.appendChild(row);
  chTop.appendChild(group);
});

document.querySelectorAll(".clip").forEach(mountClip);

