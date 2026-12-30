// Orvia landing page: the moving logo, rising words and videos that play only while seen.
// One clock drives everything on screen. It stops when nothing shows, when the tab is
// hidden and when the person prefers less motion. The page reads fully without this file.
import { createMark, introPose, markPose, marks } from "./orvia-motion.mjs";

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

// The hero plays the video intro once: the small logo pops in, the words rise and the
// large logo grows from the corner. After that both logos keep turning.
{
    const small = mountMark(document.getElementById("hero-small"));
    const large = mountMark(document.getElementById("hero-large"));
    const title = splitWords(document.getElementById("hero-title"));
    const line = splitWords(document.getElementById("hero-line"));
    const place = (words, pose) => words.forEach((word, i) => {
        const { y, rotate } = pose(i);
        word.style.transform = `translateY(${y}%) rotate(${rotate}deg)`;
    });
    animate(document.getElementById("hero"), t => {
        // With less motion, show the intro's last frame.
        const pose = introPose(still.matches ? 3 : t - .3);
        small.draw(pose.small);
        large.draw(pose.large);
        place(title, pose.title);
        place(line, pose.line);
    });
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
