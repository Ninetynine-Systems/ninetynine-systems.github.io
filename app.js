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

  function hold(clip, held) {
    clip._held = held;
    clip.setAttribute("aria-pressed", String(held));
    set(clip, !held);
  }

  Array.prototype.forEach.call(clips, function (clip) {
    clip._held = false;
    clip.addEventListener("click", function () { hold(clip, !clip.querySelector("video").paused); });
    observer.observe(clip);
  });

  // A button with data-clips="id" pauses or plays every video inside that element. Its words
  // follow the videos, so they stay right when one video is pressed on its own.
  Array.prototype.forEach.call(document.querySelectorAll("[data-clips]"), function (button) {
    var group = document.getElementById(button.getAttribute("data-clips")).querySelectorAll(".clip");
    var videos = Array.prototype.map.call(group, function (clip) { return clip.querySelector("video"); });
    function playing() { return videos.some(function (video) { return !video.paused; }); }
    function label() { button.textContent = playing() ? "Pause videos" : "Play videos"; }
    videos.forEach(function (video) {
      video.addEventListener("play", label);
      video.addEventListener("pause", label);
    });
    button.addEventListener("click", function () {
      var held = playing();
      Array.prototype.forEach.call(group, function (clip) { hold(clip, held); });
    });
    label();
    button.hidden = false;
  });
})();
