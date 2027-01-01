// The moving Orvia logo, the video intro and the change to the next screen.
// Every frame is a pure function of time in seconds. The caller owns the clock,
// so the same code draws a page, a video frame or a test. See README.md.

export const colors = ["#A56A7D", "#FF4B6A", "#FFEFEA"];
export const wine = "#911b3e";

// The three layers of branding/orvia-app.svg and branding/orvia-assistant.svg, back to front.
export const marks = {
    app: [
        "M455 250 C598 246 718 368 722 520 C726 672 622 814 476 816 C330 818 200 682 196 514 C192 346 312 254 455 250 Z",
        "M566 206 C708 208 830 356 828 522 C826 688 748 768 618 766 C488 764 284 682 258 542 C232 402 424 204 566 206 Z",
        "M536 304 C650 306 770 398 768 524 C766 650 658 726 538 728 C418 730 346 578 342 456 C338 334 422 302 536 304 Z",
    ],
    assistant: [
        "M352 266 C430 260 470 302 512 302 C554 302 624 282 692 286 C760 290 732 434 732 514 C732 594 806 748 736 792 C666 836 568 734 488 734 C408 734 328 784 252 748 C176 712 274 566 280 488 C286 410 274 272 352 266 Z",
        "M754 224 C818 270 708 446 694 514 C680 582 746 710 684 746 C622 782 536 694 468 694 C400 694 338 704 296 652 C254 600 328 528 338 464 C348 400 366 362 422 354 C478 346 508 348 556 316 C604 284 690 178 754 224 Z",
        "M690 316 C740 354 638 462 634 514 C630 566 690 650 642 678 C594 706 542 624 490 616 C438 608 364 602 354 548 C344 494 458 456 506 422 C554 388 640 278 690 316 Z",
    ],
};

const clamp = x => Math.min(1, Math.max(0, x));
export const easeOut = x => 1 - (1 - clamp(x)) ** 4;
const easeInOut = x => (x = clamp(x), x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);
export const spring = x => (x = clamp(x), x === 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(7.5 * x));

// Degrees a second for each layer. The middle one turns the other way, which makes
// the outline change shape although no path changes.
export const turn = [38, -52, 64];

/** Rotation in degrees and scale of the three layers at time t. */
export function markPose(t, scale = 1) {
    return turn.map((speed, i) => ({
        rotate: speed * t,
        scale: scale * (1 + .035 * Math.sin(t * 2.4 + i * 2)),
    }));
}

/** The intro at time t, from an empty screen at -0.3: the small logo pops in, words rise, the large logo grows. */
export function introPose(t) {
    return {
        small: markPose(t * (1 + 1.5 * (1 - easeOut(t / 1.6))), spring((t + .3) / .9)),
        large: markPose(t * .55 + .3, .55 + .45 * easeOut((t + .45) / 1.1)),
        title: word => wordPose(t + .25 - word * .055, .62),
        line: word => wordPose(t - word * .035, .55),
    };
}
// A word starts under its own line, a little tilted. The caller clips each word.
function wordPose(t, seconds) {
    const left = 1 - easeOut(t / seconds);
    return { y: left * 112, rotate: left * 5 };
}

/** Seconds the change to the next screen takes. */
export const wipeSeconds = .62;
/**
 * The change at p from 0 to 1. Layers one and two are drawn in wine and rose. The third is
 * the opening through which the next screen shows. Draw them with wipeUnit().
 */
export function wipePose(p) {
    const degrees = 180 / Math.PI;
    return [
        { scale: easeInOut(p / .72), rotate: p * 1.2 * degrees },
        { scale: easeInOut((p - .12) / .72), rotate: -p * degrees },
        { scale: easeInOut((p - .26) / .74), rotate: p * .8 * degrees },
    ];
}

/** Pixels for each unit of the paths, so the change from (x, y) ends covering every corner. */
export function wipeUnit(width, height, x, y) {
    // Every layer keeps at least 155 units from its turning point to its outline.
    return Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) / 155;
}

/** An SVG logo. Call draw(markPose(t)) for each frame. */
export function createMark(shape = marks.app, box = "163 163 698 698") {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", box);
    svg.setAttribute("aria-hidden", "true");
    const layers = shape.map((d, i) => {
        const path = document.createElementNS(ns, "path");
        path.setAttribute("d", d);
        path.setAttribute("fill", colors[i]);
        svg.append(path);
        return path;
    });
    const draw = pose => pose.forEach(({ rotate, scale }, i) => {
        layers[i].setAttribute("transform",
            `translate(512 512) rotate(${rotate}) scale(${scale}) translate(-512 -512)`);
    });
    return { svg, draw };
}

/** The outline of one layer as an SVG path in screen pixels, such as for clip-path: path(). */
export function outline(d, { scale, rotate }, unit, x, y) {
    const angle = rotate * Math.PI / 180;
    const c = Math.cos(angle) * scale * unit, s = Math.sin(angle) * scale * unit;
    const points = d.match(/-?\d+(\.\d+)?/g).map(Number);
    let out = "";
    for (let i = 0; i < points.length; i += 2) {
        const px = points[i] - 512, py = points[i + 1] - 512;
        out += (i === 0 ? "M" : i % 6 === 2 ? "C" : " ")
            + (px * c - py * s + x).toFixed(1) + " " + (px * s + py * c + y).toFixed(1);
    }
    return out + "Z";
}
