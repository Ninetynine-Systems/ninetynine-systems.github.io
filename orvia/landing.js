// Orvia landing page: the moving logo, rising words and videos that play only while seen.
// One clock drives everything on screen. It stops when nothing shows, when the tab is
// hidden and when the person prefers less motion. The page reads fully without this file.
import { createMark, easeOut, markPose, marks, outline, spring, wine, wipePose, wipeUnit } from "./orvia-motion.mjs";

document.documentElement.classList.add("has-motion");
const still = matchMedia("(prefers-reduced-motion: reduce)");

const live = new Set();
let running = false, origin;
function tick(now) {
    origin ??= now;
    const t = (now - origin) / 1000;
    live.forEach(draw => draw(t));
    if (live.size && !still.matches && !document.hidden) requestAnimationFrame(tick);
    else running = false;
}
function wake() {
    if (running || !live.size || still.matches || document.hidden) return;
    running = true;
    requestAnimationFrame(tick);
}
document.addEventListener("visibilitychange", wake);
still.addEventListener("change", wake);

const seen = new IntersectionObserver(entries => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (target._draw) isIntersecting ? live.add(target._draw) : live.delete(target._draw);
        if (isIntersecting) target.classList.add("is-seen");
        if (target.tagName === "VIDEO") {
            target._near = intersectionRatio >= .35;
            setPlaying(target, target._near && !target._held && !still.matches);
        }
    }
    wake();
}, { threshold: [0, .35] });

/** Draw on every frame while the element is on screen. draw(t) gets seconds since the page started. */
function animate(element, draw) {
    element._draw = draw;
    draw(0);
    seen.observe(element);
}

function setPlaying(video, on) {
    if (on) video.play().catch(() => {}); else video.pause();
}

/** Wrap each word so it can rise from under its line. Returns the inner spans in order. */
function splitWords(element) {
    const words = [];
    const walk = node => {
        for (const child of [...node.childNodes]) {
            if (child.nodeType === 1) { walk(child); continue; }
            const fragment = document.createDocumentFragment();
            for (const part of child.textContent.split(/(\s+)/)) {
                if (!part.trim()) { fragment.append(part); continue; }
                const clip = document.createElement("span");
                clip.className = "o-word";
                const inner = clip.appendChild(document.createElement("span"));
                inner.textContent = part;
                inner.style.setProperty("--i", words.length);
                words.push(inner);
                fragment.append(clip);
            }
            child.replaceWith(fragment);
        }
    };
    walk(element);
    return words;
}

function mountMark(element, shape) {
    const mark = createMark(shape);
    element.append(mark.svg);
    return mark;
}

// <i class="o-mark" data-mark="app" data-speed=".5">
for (const element of document.querySelectorAll("[data-mark]")) {
    const mark = mountMark(element, marks[element.dataset.mark]);
    const speed = Number(element.dataset.speed || 1);
    animate(element, t => mark.draw(markPose(t * speed)));
}

for (const element of document.querySelectorAll("[data-rise]")) {
    splitWords(element);
    seen.observe(element);
}

// Each video has a pause button. A video the person paused stays paused.
for (const video of document.querySelectorAll(".o-phone video")) {
    const button = video.parentElement.querySelector(".o-phone__toggle");
    const sync = () => {
        button.setAttribute("aria-pressed", String(video.paused));
        button.setAttribute("aria-label", video.paused ? "Play video" : "Pause video");
    };
    video.addEventListener("play", sync);
    video.addEventListener("pause", sync);
    button.addEventListener("click", () => {
        video._held = !video.paused;
        setPlaying(video, video.paused);
    });
    sync();
    seen.observe(video);
}

// A subtitle line chooses the video on the phone beside it. A line with data-at is a chapter
// of one video: it jumps to that second, and the lines follow the video as it plays.
for (const show of document.querySelectorAll(".o-show")) {
    const lines = [...show.querySelectorAll(".o-sub")];
    const video = show.querySelector("video");
    const press = line => lines.forEach(other => other.setAttribute("aria-pressed", String(other === line)));
    for (const line of lines) line.addEventListener("click", () => {
        press(line);
        const file = `/assets/video/orvia/${line.dataset.video}`;
        if (!video.getAttribute("src").startsWith(file + ".")) {
            video.poster = `${file}.jpg`;
            video.src = `${file}.mp4`;
        }
        video.setAttribute("aria-label", `Video with no sound: ${line.textContent}`);
        if (line.dataset.at) {
            const seek = () => { video.currentTime = Number(line.dataset.at); };
            if (video.readyState) seek(); else video.addEventListener("loadedmetadata", seek, { once: true });
            if (still.matches) video.load();
        }
        video._held = false;
        // On a narrow screen the phone is below the lines, so bring it into view.
        if (!video._near) video.parentElement.scrollIntoView({ block: "center", behavior: still.matches ? "auto" : "smooth" });
        if (!still.matches) video.play().catch(() => {});
    });
    const chapters = lines.filter(line => line.dataset.at);
    if (chapters.length) video.addEventListener("timeupdate", () => {
        const now = chapters.findLast(line => Number(line.dataset.at) <= video.currentTime + .2) ?? chapters[0];
        if (now.getAttribute("aria-pressed") !== "true") press(now);
    });
}

// The start of the page, as in the app. The cover is in the page from the first paint, in the
// system's light or dark colour (see .o-cover in landing.css). Here the logo pops in, then its
// shapes grow from the centre in wine and rose, and the third shape is a hole onto the page.
// It is drawn on a canvas: in the app, changing clip paths was too slow on a phone.
const POP = .75, WIPE = .95; // seconds
function intro(cover) {
    const root = document.documentElement;
    const canvas = cover.querySelector("canvas"), pen = canvas.getContext("2d");
    const from = getComputedStyle(cover).backgroundColor;
    const logo = cover.appendChild(document.createElement("i"));
    logo.className = "o-mark o-cover__logo";
    const mark = mountMark(logo, marks.app);
    root.classList.add("is-intro");
    let start;
    function frame(now) {
        start ??= now;
        const t = (now - start) / 1000, p = (t - POP) / WIPE;
        if (p >= 1) { root.classList.remove("is-intro"); cover.remove(); return; }
        mark.draw(markPose(t, spring(t / .8)));
        if (p > 0) {
            const width = cover.clientWidth, height = cover.clientHeight;
            // The shapes move too fast for more pixels to show.
            const density = Math.min(devicePixelRatio, 2);
            if (canvas.width !== Math.ceil(width * density) || canvas.height !== Math.ceil(height * density)) {
                canvas.width = Math.ceil(width * density);
                canvas.height = Math.ceil(height * density);
            }
            pen.setTransform(density, 0, 0, density, 0, 0);
            const x = width / 2, y = height / 2, unit = wipeUnit(width, height, x, y), pose = wipePose(p);
            const fill = (layer, color) => {
                if (pose[layer].scale <= 0) return;
                pen.fillStyle = color;
                pen.fill(new Path2D(outline(marks.app[layer], pose[layer], unit, x, y)));
            };
            pen.globalCompositeOperation = "source-over";
            pen.fillStyle = from;
            pen.fillRect(0, 0, width, height);
            fill(0, wine);
            fill(1, "#FF4B6A");
            pen.globalCompositeOperation = "destination-out";
            fill(2, "#000");
            cover.classList.add("is-drawn");
            logo.style.scale = 1 - easeOut(p / .3);
            // The page behind starts to move as the hole opens.
            if (pose[2].scale > 0) root.classList.remove("is-intro");
        }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}
const cover = document.querySelector(".o-cover");
if (cover && getComputedStyle(cover).display !== "none") {
    // Someone who comes back to a place further down the page should not wait.
    if (scrollY > 4) cover.remove(); else intro(cover);
}
