document.documentElement.classList.add("has-js");

(function initHeader() {
  var header = document.getElementById("site-header");
  var sentinel = document.getElementById("scroll-sentinel");
  if (!header || !sentinel || !("IntersectionObserver" in window)) return;

  var observer = new IntersectionObserver(function (entries) {
    header.classList.toggle("is-scrolled", !entries[0].isIntersecting);
  });

  observer.observe(sentinel);
})();

// Product videos (.clip) play only while they are on screen, so a page does not download
// them until they are needed. A press pauses one and it then stays paused. People who ask
// for less motion get the still picture, and a press plays the video.
(function initClips() {
  var clips = document.querySelectorAll(".clip");
  if (!clips.length || !("IntersectionObserver" in window)) return;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");

  function set(clip, on) {
    var video = clip.querySelector("video");
    if (on) { var started = video.play(); if (started) started.catch(function () {}); }
    else video.pause();
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var clip = entry.target;
      clip._seen = entry.isIntersecting;
      set(clip, clip._seen && !clip._held && !still.matches);
    });
  }, { threshold: 0.35 });

  Array.prototype.forEach.call(clips, function (clip) {
    clip._held = false;
    clip.addEventListener("click", function () {
      var video = clip.querySelector("video");
      clip._held = !video.paused;
      clip.setAttribute("aria-pressed", String(clip._held));
      set(clip, !clip._held);
    });
    observer.observe(clip);
  });
})();
