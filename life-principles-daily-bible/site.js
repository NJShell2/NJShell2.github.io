/* Life Principles Daily Bible - site script
   Plain JavaScript, no libraries, no external calls except the
   YouTube embed for a day that has a published video.
   Loads readings.json (the 365-day 2027 schedule) and videos.json
   (date -> YouTube video ID, empty until episodes publish), then
   shows the chosen day: its four readings, its Life Principle
   when one is assigned, and its video, or a "video coming" state
   when no video is published yet. Never renders a broken player. */

(function () {
  "use strict";

  var FIRST = "2027-01-01";
  var LAST = "2027-12-31";

  var dateInput = document.getElementById("date-input");
  var todayBtn = document.getElementById("today-btn");
  var prevBtn = document.getElementById("prev-btn");
  var nextBtn = document.getElementById("next-btn");
  var dayTitle = document.getElementById("day-title");
  var dayMeta = document.getElementById("day-meta");
  var videoBox = document.getElementById("video-box");
  var principleBox = document.getElementById("principle-box");
  var principleText = document.getElementById("principle-text");
  var readingOt = document.getElementById("reading-ot");
  var readingPsalm = document.getElementById("reading-psalm");
  var readingProverb = document.getElementById("reading-proverb");
  var readingNt = document.getElementById("reading-nt");
  var verseCount = document.getElementById("verse-count");
  var principlesList = document.getElementById("principles-list");

  var daysByDate = {};
  var videosByDate = {};
  var principles = [];
  var loaded = false;

  /* Local-date YYYY-MM-DD, so "today" means the visitor's own day,
     not a UTC date that could be a day off. */
  function localDateString(d) {
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + "-" +
      (m < 10 ? "0" + m : m) + "-" +
      (day < 10 ? "0" + day : day);
  }

  function parseDate(s) {
    var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    if (!parts) {
      return null;
    }
    var d = new Date(+parts[1], +parts[2] - 1, +parts[3]);
    if (d.getFullYear() !== +parts[1] ||
        d.getMonth() !== +parts[2] - 1 ||
        d.getDate() !== +parts[3]) {
      return null;
    }
    return d;
  }

  function clampDate(s) {
    if (!s || s < FIRST) {
      return FIRST;
    }
    if (s > LAST) {
      return LAST;
    }
    return s;
  }

  function shiftDate(s, delta) {
    var d = parseDate(s);
    if (!d) {
      return clampDate(s);
    }
    d.setDate(d.getDate() + delta);
    return clampDate(localDateString(d));
  }

  function defaultDate() {
    var today = localDateString(new Date());
    if (today >= FIRST && today <= LAST) {
      return today;
    }
    return FIRST;
  }

  function showDay(dateStr) {
    dateStr = clampDate(dateStr);
    dateInput.value = dateStr;
    var day = daysByDate[dateStr];
    if (!day) {
      return;
    }

    dayTitle.textContent = "Day " + day.day + ": " +
      day.weekday + ", " + formatLongDate(dateStr);
    dayMeta.textContent = "Day " + day.day + " of 365 in 2027";

    readingOt.textContent = day.ot;
    readingPsalm.textContent = day.psalm;
    readingProverb.textContent = day.proverb;
    readingNt.textContent = day.nt;
    verseCount.textContent = day.total_verses + " verses today.";

    if (day.life_principle) {
      principleText.innerHTML = "";
      var num = document.createElement("span");
      num.className = "principle-num";
      num.textContent = "Life Principle " + day.life_principle.number;
      var name = document.createElement("span");
      name.textContent = day.life_principle.name;
      principleText.appendChild(num);
      principleText.appendChild(name);
      principleBox.hidden = false;
    } else {
      principleText.textContent = "Today's video explores one of the thirty Life Principles. See the full list below.";
      principleBox.hidden = false;
    }

    var videoId = videosByDate[dateStr];
    videoBox.innerHTML = "";
    if (videoId) {
      var frame = document.createElement("div");
      frame.className = "video-frame";
      var iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube.com/embed/" + videoId;
      iframe.title = "Life Principles Daily Bible, Day " + day.day +
        " (" + formatLongDate(dateStr) + ")";
      iframe.setAttribute("allow",
        "accelerometer; autoplay; clipboard-write; encrypted-media; " +
        "gyroscope; picture-in-picture; web-share");
      iframe.setAttribute("allowfullscreen", "");
      frame.appendChild(iframe);
      videoBox.appendChild(frame);
      var watch = document.createElement("p");
      watch.className = "meta";
      var link = document.createElement("a");
      link.href = "https://youtu.be/" + videoId;
      link.textContent = "Watch on YouTube";
      watch.appendChild(link);
      videoBox.appendChild(watch);
    } else {
      var coming = document.createElement("div");
      coming.className = "video-coming";
      var title = document.createElement("p");
      title.className = "coming-title";
      title.textContent = "Video coming soon";
      var body = document.createElement("p");
      body.textContent = "The video for " + formatLongDate(dateStr) +
        " has not published yet. The readings above are ready to read " +
        "today, and the video will appear here when it goes live.";
      var channel = document.createElement("p");
      var channelLink = document.createElement("a");
      channelLink.href = "https://www.youtube.com/@NJShell2";
      channelLink.textContent = "Watch the series on @NJShell2";
      channel.appendChild(channelLink);
      coming.appendChild(title);
      coming.appendChild(body);
      coming.appendChild(channel);
      videoBox.appendChild(coming);
    }

    prevBtn.disabled = dateStr <= FIRST;
    nextBtn.disabled = dateStr >= LAST;
  }

  function formatLongDate(dateStr) {
    var d = parseDate(dateStr);
    if (!d) {
      return dateStr;
    }
    var months = ["January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"];
    return months[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
  }

  function renderPrinciples() {
    principlesList.innerHTML = "";
    principles.forEach(function (name, i) {
      var li = document.createElement("li");
      li.textContent = "Principle " + (i + 1) + ": " + name;
      principlesList.appendChild(li);
    });
  }

  function initialDate() {
    var params = new URLSearchParams(window.location.search);
    var q = params.get("date");
    if (q && parseDate(q)) {
      return clampDate(q);
    }
    return defaultDate();
  }

  dateInput.addEventListener("change", function () {
    if (parseDate(dateInput.value)) {
      showDay(dateInput.value);
    } else {
      dateInput.value = clampDate(dateInput.value || FIRST);
      showDay(dateInput.value);
    }
  });
  todayBtn.addEventListener("click", function () {
    showDay(defaultDate());
  });
  prevBtn.addEventListener("click", function () {
    showDay(shiftDate(dateInput.value, -1));
  });
  nextBtn.addEventListener("click", function () {
    showDay(shiftDate(dateInput.value, 1));
  });

  Promise.all([
    fetch("readings.json").then(function (r) { return r.json(); }),
    fetch("videos.json").then(function (r) { return r.json(); })
  ]).then(function (results) {
    var data = results[0];
    var videos = results[1];
    (data.days || []).forEach(function (day) {
      daysByDate[day.date] = day;
    });
    principles = data.life_principles || [];
    videosByDate = (videos && videos.videos) || {};
    loaded = true;
    renderPrinciples();
    showDay(initialDate());
  }).catch(function () {
    dayTitle.textContent = "The reading schedule could not be loaded.";
    dayMeta.textContent = "Please check your connection and reload the page.";
    videoBox.innerHTML = "";
  });
})();
