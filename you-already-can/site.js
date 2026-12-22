/* You Already Can - shared site script
   Plain JavaScript, no libraries, no external calls.
   Powers twenty-four things:
   1. Step-by-step demos (data-demo)
   2. The 60-second challenge timer (data-timer)
   3. The draw-it-here canvas (data-draw-canvas)
   4. The cognate matcher (data-match)
   5. The playable drum roll (data-drum)
   6. The playable piano keyboard and chords (data-piano)
   7. The centered photo and thirds photo (data-photo)
   8. The write-your-own word counter (data-write-count)
   9. The singing tuner (data-tuner)
   10. The slow-breath guide (data-breath)
   11. The runnable print line (data-code)
   12. The interactive chess board (data-chess)
   13. The juggling toss (data-juggle)
   14. The dancing beat stepper (data-dance)
   15. The reading-music note finder (data-readmusic)
   16. The meditation breathing circle (data-meditate)
   17. The whistle breath comparison (data-whistle)
   18. The key card trick (data-magic)
   19. The harmonica hole finder (data-harmonica)
   20. The ukulele strum (data-ukulele)
   21. The beatbox kick (data-beatbox)
   22. The poetry word-by-word image (data-poetry)
   23. The run-walk plan timer (data-runwalk)
   24. The flat and meant line (data-acting)
   Sound for 5, 6, 9, 14, 15, 19, 20, and 21 is made in the browser with the Web Audio API:
   no sound files, no outside services. If audio is unavailable the
   visuals still work.
   Every feature degrades gracefully: if JavaScript is off, the
   lesson text still reads complete and the demos show nothing
   hidden, because all steps start visible in the HTML and this
   script hides them only when it runs. */

(function () {
  "use strict";

  /* 1. Step-by-step demos */

  document.querySelectorAll("[data-demo]").forEach(function (demo) {
    var steps = Array.prototype.slice.call(demo.querySelectorAll(".demo-step"));
    var caption = demo.querySelector("[data-step-caption]");
    var count = demo.querySelector("[data-step-count]");
    var nextBtn = demo.querySelector("[data-next-step]");
    var resetBtn = demo.querySelector("[data-reset-demo]");
    var nextLabel = nextBtn ? nextBtn.textContent : "Draw the next step";
    var startCaption = demo.getAttribute("data-start-caption") ||
      "Press the button to draw the first step.";
    var countWord = demo.getAttribute("data-count-word") || "steps drawn";
    var shown = 0;
    demo.classList.add("interactive");

    function render() {
      steps.forEach(function (step, i) {
        step.classList.toggle("shown", i < shown);
      });
      if (caption) {
        if (shown === 0) {
          caption.textContent = startCaption;
        } else {
          caption.textContent = steps[shown - 1].getAttribute("data-caption") || "";
        }
      }
      if (count) {
        count.textContent = shown === 0
          ? "0 of " + steps.length + " " + countWord
          : shown + " of " + steps.length + " " + countWord;
      }
      if (nextBtn) {
        nextBtn.disabled = shown >= steps.length;
        nextBtn.textContent = shown >= steps.length ? "Finished" : nextLabel;
      }
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (shown < steps.length) {
          shown += 1;
          render();
        }
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        shown = 0;
        render();
      });
    }
    render();
  });

  /* 2. Sixty-second challenge timer */

  document.querySelectorAll("[data-timer]").forEach(function (box) {
    var display = box.querySelector("[data-timer-display]");
    var message = box.querySelector("[data-timer-message]");
    var startBtn = box.querySelector("[data-timer-start]");
    var doneText = box.getAttribute("data-timer-done") || "Time is up. Well done.";
    var secondsLeft = 60;
    var intervalId = null;

    function show(seconds) {
      var m = Math.floor(seconds / 60);
      var s = seconds % 60;
      display.textContent = m + ":" + (s < 10 ? "0" + s : s);
    }

    function stop() {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
    }

    if (startBtn) {
      startBtn.addEventListener("click", function () {
        stop();
        secondsLeft = 60;
        message.textContent = "";
        startBtn.disabled = true;
        startBtn.textContent = "Timer running";
        show(secondsLeft);
        intervalId = setInterval(function () {
          secondsLeft -= 1;
          show(secondsLeft);
          if (secondsLeft <= 0) {
            stop();
            message.textContent = doneText;
            startBtn.disabled = false;
            startBtn.textContent = "Start again";
          }
        }, 1000);
      });
    }
    show(60);
  });

  /* 3. Draw-it-here canvas */

  document.querySelectorAll("[data-draw-canvas]").forEach(function (canvas) {
    var ctx = canvas.getContext("2d");
    var clearBtn = document.querySelector("[data-clear-canvas]");
    var drawing = false;

    function resizeCanvas() {
      var rect = canvas.getBoundingClientRect();
      canvas.width = Math.round(rect.width * 2);
      canvas.height = Math.round(rect.height * 2);
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#2a2118";
    }

    function point(event) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) * (canvas.width / rect.width),
        y: (event.clientY - rect.top) * (canvas.height / rect.height)
      };
    }

    canvas.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      drawing = true;
      var p = point(event);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    });
    canvas.addEventListener("pointermove", function (event) {
      if (!drawing) {
        return;
      }
      event.preventDefault();
      var p = point(event);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    });
    function endStroke() {
      drawing = false;
    }
    canvas.addEventListener("pointerup", endStroke);
    canvas.addEventListener("pointerleave", endStroke);

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      });
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
  });

  /* 4. Cognate matcher (Spanish) */

  document.querySelectorAll("[data-match]").forEach(function (group) {
    var buttons = Array.prototype.slice.call(
      group.querySelectorAll("[data-match-key]"));
    var message = group.querySelector("[data-match-message]");
    var startMessage = message ? message.textContent : "";
    var selected = null;
    var matched = 0;
    var totalPairs = 0;
    var seen = {};
    buttons.forEach(function (btn) {
      var key = btn.getAttribute("data-match-key");
      if (!seen[key]) { seen[key] = true; totalPairs += 1; }
    });

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.classList.contains("matched")) {
          return;
        }
        if (selected === null) {
          selected = btn;
          btn.classList.add("selected");
          if (message) {
            message.textContent = "Now tap its match on the other side.";
          }
          return;
        }
        if (selected === btn) {
          btn.classList.remove("selected");
          selected = null;
          if (message) { message.textContent = startMessage; }
          return;
        }
        if (selected.getAttribute("data-match-key") ===
            btn.getAttribute("data-match-key")) {
          selected.classList.remove("selected");
          selected.classList.add("matched");
          btn.classList.add("matched");
          selected = null;
          matched += 1;
          if (message) {
            message.textContent = matched >= totalPairs
              ? "All four matched. Learn one ending, and you unlock hundreds of words at once."
              : matched + " of " + totalPairs + " matched. Keep going.";
          }
        } else {
          selected.classList.remove("selected");
          selected = btn;
          btn.classList.add("selected");
          if (message) {
            message.textContent = "Not a match. Try another one.";
          }
        }
      });
    });
  });

  /* Shared Web Audio helper for the drum roll and the piano.
     Created lazily on the first user tap, so browsers that need a
     gesture are happy. Returns null when audio is unavailable. */

  var audioCtx = null;
  function getAudioCtx() {
    if (audioCtx !== null) {
      return audioCtx;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      return null;
    }
    try {
      audioCtx = new AC();
    } catch (e) {
      audioCtx = null;
    }
    return audioCtx;
  }

  function playTone(freq, when, dur) {
    var ctx = getAudioCtx();
    if (!ctx) {
      return;
    }
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, when);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(0.3, when + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }

  function playThump() {
    var ctx = getAudioCtx();
    if (!ctx) {
      return;
    }
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    var now = ctx.currentTime;
    osc.type = "sine";
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.12);
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /* 5. Playable drum roll (data-drum) */

  document.querySelectorAll("[data-drum]").forEach(function (kit) {
    var padR = kit.querySelector('[data-tap-hand="R"]');
    var padL = kit.querySelector('[data-tap-hand="L"]');
    var log = kit.querySelector("[data-tap-log]");
    var startLog = log ? log.textContent : "";
    var taps = [];
    var rolling = false;

    function hit(hand) {
      playThump();
      var pad = hand === "R" ? padR : padL;
      if (pad) {
        pad.classList.add("hit");
        setTimeout(function () { pad.classList.remove("hit"); }, 140);
      }
      taps.push(hand);
      if (taps.length > 12) {
        taps.shift();
      }
      if (log) {
        log.textContent = taps.length
          ? "You tapped: " + taps.join(" ")
          : startLog;
      }
    }

    if (padR) {
      padR.addEventListener("click", function () { hit("R"); });
    }
    if (padL) {
      padL.addEventListener("click", function () { hit("L"); });
    }

    kit.querySelectorAll("[data-roll]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (rolling) {
          return;
        }
        var speed = parseInt(btn.getAttribute("data-roll"), 10) || 320;
        var count = parseInt(btn.getAttribute("data-roll-count"), 10) || 8;
        var hand = "R";
        var i = 0;
        rolling = true;
        var timer = setInterval(function () {
          hit(hand);
          hand = hand === "R" ? "L" : "R";
          i += 1;
          if (i >= count) {
            clearInterval(timer);
            rolling = false;
          }
        }, speed);
      });
    });
  });

  /* 6. Playable piano keyboard and chords (data-piano) */

  var NOTE_FREQS = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00,
    A4: 440.00, B4: 493.88, C5: 523.25, D5: 587.33
  };

  document.querySelectorAll("[data-piano]").forEach(function (piano) {
    var info = piano.querySelector("[data-chord-info]");
    var panels = Array.prototype.slice.call(
      piano.querySelectorAll("[data-chord-panel]"));
    var keys = Array.prototype.slice.call(
      piano.querySelectorAll("[data-note]"));
    var chordBtns = Array.prototype.slice.call(
      piano.querySelectorAll("[data-chord]"));
    var hearBtn = piano.querySelector("[data-play-chord]");
    var cycleBtn = piano.querySelector("[data-play-cycle]");
    var current = null;
    var cycling = false;

    function showChord(name, notes) {
      current = { name: name, notes: notes };
      keys.forEach(function (key) {
        key.classList.toggle("lit",
          notes.indexOf(key.getAttribute("data-note")) !== -1);
      });
      chordBtns.forEach(function (btn) {
        btn.classList.toggle("active",
          btn.getAttribute("data-chord") === name);
      });
      panels.forEach(function (panel) {
        panel.classList.toggle("off",
          panel.getAttribute("data-chord-panel") !== name);
      });
      if (info) {
        info.textContent = name + " chord: " +
          notes.map(function (n) { return n.charAt(0); }).join(", ") + ".";
      }
    }

    function playNotes(notes, when) {
      var ctx = getAudioCtx();
      if (!ctx) {
        return;
      }
      notes.forEach(function (note) {
        playTone(NOTE_FREQS[note], when, 1.4);
      });
    }

    chordBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var notes = (btn.getAttribute("data-chord-notes") || "").split(" ");
        showChord(btn.getAttribute("data-chord"), notes);
      });
    });

    keys.forEach(function (key) {
      key.addEventListener("click", function () {
        var note = key.getAttribute("data-note");
        var ctx = getAudioCtx();
        if (ctx) {
          playTone(NOTE_FREQS[note], ctx.currentTime, 1.2);
        }
        key.classList.add("played");
        setTimeout(function () { key.classList.remove("played"); }, 300);
      });
    });

    if (hearBtn) {
      hearBtn.addEventListener("click", function () {
        if (!current) {
          if (info) {
            info.textContent = "Press a chord first, then hear it.";
          }
          return;
        }
        var ctx = getAudioCtx();
        if (ctx) {
          playNotes(current.notes, ctx.currentTime);
        }
      });
    }

    if (cycleBtn) {
      cycleBtn.addEventListener("click", function () {
        if (cycling) {
          return;
        }
        var order = ["C", "F", "G", "C"];
        var noteSets = {
          C: ["C4", "E4", "G4"],
          F: ["F4", "A4", "C5"],
          G: ["G4", "B4", "D5"]
        };
        var ctx = getAudioCtx();
        var start = ctx ? ctx.currentTime : 0;
        cycling = true;
        order.forEach(function (name, i) {
          setTimeout(function () {
            showChord(name, noteSets[name]);
            if (ctx) {
              playNotes(noteSets[name], ctx.currentTime);
            }
            if (i === order.length - 1) {
              cycling = false;
            }
          }, i * 700);
        });
        if (!ctx) {
          setTimeout(function () { cycling = false; }, order.length * 700);
        }
      });
    }

    /* Panels start visible in the HTML so the lesson reads complete
       with JavaScript off. Hide them once the script runs, until a
       chord is picked. */
    panels.forEach(function (panel) { panel.classList.add("off"); });
  });

  /* 7. Centered photo and thirds photo (data-photo) */

  document.querySelectorAll("[data-photo]").forEach(function (photo) {
    var views = {};
    photo.querySelectorAll("[data-photo-view]").forEach(function (view) {
      views[view.getAttribute("data-photo-view")] = view;
    });
    var caption = photo.querySelector("[data-photo-caption]");
    var btns = Array.prototype.slice.call(
      photo.querySelectorAll("[data-photo-btn]"));
    var captions = {
      centered: "A tree, a sun, a field, all right in the middle. Your eye " +
        "lands in the middle and stays there, because there is nowhere " +
        "else to go.",
      thirds: "The tree sits on the right-hand line, the sun sits on the " +
        "top-left crossing, and the horizon sits on the lower line. The " +
        "first one is a snapshot. The second one is a photograph."
    };

    function show(view) {
      Object.keys(views).forEach(function (name) {
        views[name].classList.toggle("off", name !== view);
      });
      btns.forEach(function (btn) {
        btn.classList.toggle("active",
          btn.getAttribute("data-photo-btn") === view);
      });
      if (caption) {
        caption.textContent = captions[view] || "";
      }
    }

    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        show(btn.getAttribute("data-photo-btn"));
      });
    });
    show("centered");
  });

  /* 8. Write-your-own word counter (data-write-count) */

  document.querySelectorAll("[data-write-count]").forEach(function (box) {
    var area = box.querySelector("textarea");
    var count = box.querySelector("[data-word-count]");
    var note = box.querySelector("[data-word-note]");

    function update() {
      var text = area ? area.value.trim() : "";
      var n = text === "" ? 0 : text.split(/\s+/).length;
      if (count) {
        count.textContent = n === 1 ? "1 word" : n + " words";
      }
      if (note) {
        note.textContent = n === 0
          ? "Write one true sentence about something you saw today."
          : n === 1
            ? "One word. Keep going. One true sentence is waiting."
            : "That is " + n + " words. One true sentence is not a " +
              "warm-up for writing. It is writing.";
      }
    }

    if (area) {
      area.addEventListener("input", update);
    }
    update();
  });

  /* 9. Singing tuner (data-tuner) */

  document.querySelectorAll("[data-tuner]").forEach(function (tuner) {
    var needle = tuner.querySelector("[data-tuner-needle]");
    var message = tuner.querySelector("[data-tuner-message]");
    var playBtn = tuner.querySelector("[data-tuner-play]");
    var startMessage = message ? message.textContent : "";

    if (playBtn) {
      playBtn.addEventListener("click", function () {
        var ctx = getAudioCtx();
        if (ctx) {
          playTone(NOTE_FREQS.A4, ctx.currentTime, 1.5);
        }
        if (needle) {
          needle.classList.add("on-pitch");
        }
        if (message) {
          message.textContent = "That is on pitch. Now hold it steady.";
        }
        playBtn.disabled = true;
        playBtn.textContent = "Played";
        setTimeout(function () {
          if (needle) {
            needle.classList.remove("on-pitch");
          }
          if (message) {
            message.textContent = startMessage;
          }
          playBtn.disabled = false;
          playBtn.textContent = "Play the note and match it";
        }, 4000);
      });
    }
  });

  /* 10. Slow-breath guide (data-breath) */

  document.querySelectorAll("[data-breath]").forEach(function (box) {
    var circle = box.querySelector("[data-breath-circle]");
    var phase = box.querySelector("[data-breath-phase]");
    var count = box.querySelector("[data-breath-count]");
    var sentence = box.querySelector("[data-breath-sentence]");
    var startBtn = box.querySelector("[data-breath-start]");
    var stopBtn = box.querySelector("[data-breath-stop]");
    var intervalId = null;
    var running = false;
    var mode = "in";
    var seconds = 4;
    var cycles = 0;

    box.classList.add("interactive");

    function render() {
      if (circle) {
        circle.classList.toggle("breathing-in", running && mode === "in");
      }
      if (phase) {
        phase.textContent = !running
          ? "Press start, and breathe with the circle."
          : mode === "in"
            ? "Breathe in through your nose, slow. Feel your shoulders rise a little."
            : "Let it out through your mouth, slow. Your shoulders drop. Your jaw unclenches.";
      }
      if (count) {
        count.textContent = running ? String(seconds) : "";
      }
      if (sentence) {
        sentence.classList.toggle("shown", cycles >= 1);
      }
      if (startBtn) {
        startBtn.disabled = running;
        startBtn.textContent = running ? "Breathing" : "Start the slow breath";
      }
    }

    function stop() {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
      running = false;
      mode = "in";
      seconds = 4;
      cycles = 0;
      render();
    }

    if (startBtn) {
      startBtn.addEventListener("click", function () {
        if (running) {
          return;
        }
        running = true;
        mode = "in";
        seconds = 4;
        cycles = 0;
        render();
        intervalId = setInterval(function () {
          seconds -= 1;
          if (seconds <= 0) {
            if (mode === "out") {
              cycles += 1;
            }
            mode = mode === "in" ? "out" : "in";
            seconds = 4;
          }
          render();
        }, 1000);
      });
    }
    if (stopBtn) {
      stopBtn.addEventListener("click", stop);
    }
    render();
  });

  /* 11. Runnable print line (data-code) */

  document.querySelectorAll("[data-code]").forEach(function (box) {
    var input = box.querySelector("[data-code-input]");
    var output = box.querySelector("[data-code-output]");
    var runBtn = box.querySelector("[data-code-run]");

    function run(line) {
      var m = /^\s*print\(\s*(["'])([\s\S]*?)\1\s*\)\s*$/.exec(line);
      if (output) {
        output.textContent = m
          ? m[2]
          : "That line did not run. If you get an error, good. Every " +
            "programmer gets errors. Read it, fix one thing, and run it again.";
      }
    }

    if (runBtn) {
      runBtn.addEventListener("click", function () {
        run(input ? input.value : "");
      });
    }
    box.querySelectorAll("[data-code-line]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var line = btn.getAttribute("data-code-line") || "";
        if (input) {
          input.value = line;
        }
        run(line);
      });
    });
  });

  /* 12. Interactive chess board (data-chess) */

  var CHESS_FILES = "abcdefgh";
  var CHESS_FOURTEEN = (function () {
    var set = {};
    var f;
    var r;
    for (f = 1; f < 8; f += 1) { set[CHESS_FILES[f] + "1"] = true; }
    for (r = 2; r < 9; r += 1) { set["a" + r] = true; }
    return set;
  })();

  document.querySelectorAll("[data-chess]").forEach(function (board) {
    var squares = {};
    board.querySelectorAll("[data-chess-square]").forEach(function (btn) {
      squares[btn.getAttribute("data-chess-square")] = btn;
    });
    var countEl = board.querySelector("[data-chess-count]");
    var message = board.querySelector("[data-chess-message]");
    var demoBtn = board.querySelector("[data-chess-demo]");
    var resetBtn = board.querySelector("[data-chess-reset]");
    var rook = "a1";
    var pawn = null;
    var king = null;
    var visited = {};
    var visitedCount = 0;
    var demoRunning = false;
    var animating = false;
    var animTimer = null;
    var demoToken = 0;

    function coords(sq) {
      return { f: CHESS_FILES.indexOf(sq.charAt(0)), r: parseInt(sq.charAt(1), 10) };
    }
    function squareAt(f, r) {
      return CHESS_FILES.charAt(f) + r;
    }
    function pathClear(from, to) {
      var a = coords(from);
      var b = coords(to);
      var stepF = b.f === a.f ? 0 : (b.f > a.f ? 1 : -1);
      var stepR = b.r === a.r ? 0 : (b.r > a.r ? 1 : -1);
      var f = a.f + stepF;
      var r = a.r + stepR;
      while (f !== b.f || r !== b.r) {
        var sq = squareAt(f, r);
        if (sq === pawn || sq === king) { return false; }
        f += stepF;
        r += stepR;
      }
      return true;
    }
    function inCheck() {
      if (!king) { return false; }
      var a = coords(rook);
      var b = coords(king);
      if (a.f !== b.f && a.r !== b.r) { return false; }
      return pathClear(rook, king);
    }
    function markVisited(sq) {
      if (CHESS_FOURTEEN[sq] && !visited[sq]) {
        visited[sq] = true;
        visitedCount += 1;
      }
    }
    function say(text) {
      if (message) { message.textContent = text; }
    }
    function render() {
      Object.keys(squares).forEach(function (sq) {
        var btn = squares[sq];
        var glyph = "";
        if (sq === rook) { glyph = "\u2656"; }
        else if (sq === pawn) { glyph = "\u265F"; }
        else if (sq === king) { glyph = "\u265A"; }
        btn.textContent = glyph;
        btn.classList.toggle("rook-here", sq === rook);
        btn.classList.remove("check-line");
      });
      if (inCheck()) {
        var a = coords(rook);
        var b = coords(king);
        var f = a.f;
        var r = a.r;
        var stepF = b.f === a.f ? 0 : (b.f > a.f ? 1 : -1);
        var stepR = b.r === a.r ? 0 : (b.r > a.r ? 1 : -1);
        f += stepF;
        r += stepR;
        while (f !== b.f || r !== b.r) {
          var mid = squares[squareAt(f, r)];
          if (mid) { mid.classList.add("check-line"); }
          f += stepF;
          r += stepR;
        }
      }
      if (countEl) {
        countEl.textContent = "Squares reached from the corner: " +
          visitedCount + " of 14";
      }
    }
    function linePath(from, to) {
      var a = coords(from);
      var b = coords(to);
      var path = [];
      var f = a.f;
      var r = a.r;
      while (f !== b.f || r !== b.r) {
        f += (b.f > f ? 1 : b.f < f ? -1 : 0);
        r += (b.r > r ? 1 : b.r < r ? -1 : 0);
        path.push(squareAt(f, r));
      }
      return path;
    }
    function stepAlong(path, stepMs, done) {
      var i = 0;
      animating = true;
      (function next() {
        if (i >= path.length) {
          animating = false;
          if (done) { done(); }
          return;
        }
        rook = path[i];
        markVisited(rook);
        render();
        i += 1;
        animTimer = setTimeout(next, stepMs);
      })();
    }
    function afterMove(captured, direction) {
      if (king && inCheck()) {
        say("That is check. The king has to move, block the line, or take the rook, because a rook in a " +
          "straight line cannot be ignored.");
        return;
      }
      if (captured) {
        say("Same move, nothing new to learn.");
        return;
      }
      if (visitedCount >= 14) {
        say("One piece, two straight lines, and already it reaches " +
          "fourteen squares. That is more than any piece on the board " +
          "except the queen.");
        return;
      }
      if (direction === "rank") {
        say("That row is called a rank. A rook owns its whole rank.");
      } else if (direction === "file") {
        say("That column is called a file. A rook owns its whole file too.");
      }
    }
    function tryMove(to) {
      if (demoRunning || animating || to === rook) { return; }
      var from = rook;
      var a = coords(from);
      var b = coords(to);
      if (a.f !== b.f && a.r !== b.r) {
        say("A rook moves in straight lines only. It does not zigzag. " +
          "It does not jump.");
        return;
      }
      if (!pathClear(from, to)) {
        say("It does not jump. Something is in the way.");
        return;
      }
      if (to === king) {
        say("That is check. The king has to move, block the line, or take the rook, because a rook in a " +
          "straight line cannot be ignored.");
        return;
      }
      var captured = (to === pawn);
      var direction = (a.r === b.r) ? "rank" : "file";
      stepAlong(linePath(from, to), 180, function () {
        if (captured) { pawn = null; }
        render();
        afterMove(captured, direction);
      });
    }
    function reset(silent) {
      if (animTimer !== null) {
        clearTimeout(animTimer);
        animTimer = null;
      }
      demoToken += 1;
      demoRunning = false;
      animating = false;
      rook = "a1";
      pawn = null;
      king = null;
      visited = {};
      visitedCount = 0;
      render();
      if (!silent) {
        say("The rook starts in the corner. Slide it across the bottom " +
          "row, or straight up the side.");
      }
      if (demoBtn) {
        demoBtn.disabled = false;
        demoBtn.textContent = "Run the whole demo";
      }
    }
    function runDemo() {
      if (demoRunning) { return; }
      reset(true);
      demoRunning = true;
      var token = demoToken;
      if (demoBtn) {
        demoBtn.disabled = true;
        demoBtn.textContent = "Demo running";
      }
      say("That row is called a rank. A rook owns its whole rank.");
      stepAlong(linePath("a1", "h1"), 200, function () {
        stepAlong(linePath("h1", "a1"), 120, function () {
          say("That column is called a file. A rook owns its whole file " +
            "too. So one piece, two straight lines, and already it " +
            "reaches fourteen squares.");
          stepAlong(linePath("a1", "a8"), 200, function () {
            if (token !== demoToken) { return; }
            pawn = "a5";
            render();
            say("A pawn sits in the middle of the board, on the rook's file.");
            setTimeout(function () {
              if (token !== demoToken) { return; }
              stepAlong(linePath("a8", "a5"), 200, function () {
                if (token !== demoToken) { return; }
                pawn = null;
                render();
                say("Same move, nothing new to learn.");
                setTimeout(function () {
                  if (token !== demoToken) { return; }
                  king = "h5";
                  render();
                  say("The rook slides across its row and stares straight " +
                    "down the row at the enemy king. That is check. The " +
                    "king has to move, block the line, or take the rook, because a rook in a straight line " +
                    "cannot be ignored.");
                  demoRunning = false;
                  if (demoBtn) {
                    demoBtn.disabled = false;
                    demoBtn.textContent = "Run the whole demo";
                  }
                }, 900);
              });
            }, 900);
          });
        });
      });
    }

    Object.keys(squares).forEach(function (sq) {
      squares[sq].addEventListener("click", function () {
        tryMove(sq);
      });
    });
    if (demoBtn) {
      demoBtn.addEventListener("click", runDemo);
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", function () { reset(false); });
    }
    render();
  });

  /* 13. Juggling toss (data-juggle) */

  document.querySelectorAll("[data-juggle]").forEach(function (box) {
    var ball = box.querySelector("[data-juggle-ball]");
    var message = box.querySelector("[data-juggle-message]");
    var countEl = box.querySelector("[data-juggle-count]");
    var tossBtn = box.querySelector("[data-juggle-toss]");
    var loopBtn = box.querySelector("[data-juggle-loop]");
    var stopBtn = box.querySelector("[data-juggle-stop]");
    var LEFT = { x: 60, y: 176 };
    var RIGHT = { x: 240, y: 176 };
    var side = "left";
    var catches = 0;
    var flying = false;
    var looping = false;

    function setBall(x, y) {
      if (!ball) { return; }
      ball.setAttribute("cx", String(Math.round(x)));
      ball.setAttribute("cy", String(Math.round(y)));
    }
    function renderCount() {
      if (countEl) {
        countEl.textContent = catches === 1 ? "1 catch" : catches + " catches";
      }
    }
    function say(text) {
      if (message) { message.textContent = text; }
    }
    function toss(done) {
      if (flying) { return; }
      flying = true;
      var from = side === "left" ? LEFT : RIGHT;
      var to = side === "left" ? RIGHT : LEFT;
      var start = null;
      var dur = 800;
      function frame(now) {
        if (start === null) { start = now; }
        var t = (now - start) / dur;
        if (t >= 1) { t = 1; }
        var x = from.x + (to.x - from.x) * t;
        var y = from.y + (to.y - from.y) * t - 480 * t * (1 - t);
        setBall(x, y);
        if (t < 1) {
          requestAnimationFrame(frame);
        } else {
          side = side === "left" ? "right" : "left";
          catches += 1;
          flying = false;
          renderCount();
          say("Caught. Soft. No grabbing, no snatching.");
          if (done) { done(); }
        }
      }
      requestAnimationFrame(frame);
    }
    if (tossBtn) {
      tossBtn.addEventListener("click", function () {
        toss();
      });
    }
    if (loopBtn) {
      loopBtn.addEventListener("click", function () {
        if (looping || flying) { return; }
        looping = true;
        loopBtn.disabled = true;
        loopBtn.textContent = "Tossing back and forth";
        if (tossBtn) { tossBtn.disabled = true; }
        say("Back and forth, over and over. That is where all juggling starts.");
        (function again() {
          if (!looping) { return; }
          toss(function () {
            if (looping) { setTimeout(again, 200); }
          });
        })();
      });
    }
    if (stopBtn) {
      stopBtn.addEventListener("click", function () {
        looping = false;
        if (loopBtn) {
          loopBtn.disabled = false;
          loopBtn.textContent = "Keep tossing back and forth";
        }
        if (tossBtn) { tossBtn.disabled = false; }
        say("Stopped. Pick it up and toss it again.");
      });
    }
    renderCount();
  });

  /* 14. Dancing beat stepper (data-dance) */

  document.querySelectorAll("[data-dance]").forEach(function (box) {
    var beats = Array.prototype.slice.call(
      box.querySelectorAll("[data-dance-beat]"));
    var foot = box.querySelector("[data-dance-foot]");
    var countEl = box.querySelector("[data-dance-count]");
    var stepBtn = box.querySelector("[data-dance-step]");
    var startBtn = box.querySelector("[data-dance-start]");
    var stopBtn = box.querySelector("[data-dance-stop]");
    var beat = 0;
    var steps = 0;
    var running = false;
    var intervalId = null;

    function render() {
      beats.forEach(function (b, i) {
        b.classList.toggle("current", running && i === beat - 1);
      });
      if (foot) {
        foot.textContent = beat === 0
          ? "Press start, and put your foot down when the beat lands."
          : beat % 2 === 1 ? "Left foot down." : "Right foot down.";
      }
      if (countEl) {
        countEl.textContent = steps === 1 ? "1 step" : steps + " steps";
      }
      if (startBtn) {
        startBtn.disabled = running;
        startBtn.textContent = running ? "Beat going" : "Keep the beat going";
      }
    }

    function advance() {
      beat = beat % 4 + 1;
      steps += 1;
      playThump();
      render();
    }

    function stop() {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
      running = false;
      render();
    }

    if (stepBtn) {
      stepBtn.addEventListener("click", function () {
        if (running) {
          return;
        }
        advance();
      });
    }
    if (startBtn) {
      startBtn.addEventListener("click", function () {
        if (running) {
          return;
        }
        running = true;
        render();
        intervalId = setInterval(advance, 1000);
      });
    }
    if (stopBtn) {
      stopBtn.addEventListener("click", stop);
    }
    render();
  });

  /* 15. Reading-music note finder (data-readmusic) */

  document.querySelectorAll("[data-readmusic]").forEach(function (box) {
    var notes = Array.prototype.slice.call(box.querySelectorAll(".read-note"));
    var caption = box.querySelector("[data-read-caption]");
    var count = box.querySelector("[data-read-count]");
    var nextBtn = box.querySelector("[data-read-next]");
    var resetBtn = box.querySelector("[data-read-reset]");
    var startCaption = caption ? caption.textContent : "";
    var captions = [
      box.getAttribute("data-read-caption-1") || "",
      box.getAttribute("data-read-caption-2") || "",
      box.getAttribute("data-read-caption-3") || ""
    ];
    var shown = 0;
    box.classList.add("interactive");

    function render() {
      notes.forEach(function (note) {
        var stage = parseInt(note.getAttribute("data-read-note-stage"), 10) || 0;
        note.classList.toggle("shown", stage <= shown);
      });
      if (caption) {
        caption.textContent = shown === 0 ? startCaption : captions[shown - 1];
      }
      if (count) {
        count.textContent = shown === 0
          ? "0 of 3 notes found"
          : shown + " of 3 notes found";
      }
      if (nextBtn) {
        nextBtn.disabled = shown >= 3;
        nextBtn.textContent = shown >= 3 ? "Found them all" : "Find the next note";
      }
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (shown < 3) {
          shown += 1;
          render();
        }
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        shown = 0;
        render();
      });
    }

    box.querySelectorAll("[data-note]").forEach(function (key) {
      key.addEventListener("click", function () {
        var note = key.getAttribute("data-note");
        var ctx = getAudioCtx();
        if (ctx && NOTE_FREQS[note]) {
          playTone(NOTE_FREQS[note], ctx.currentTime, 1.2);
        }
        key.classList.add("played");
        setTimeout(function () { key.classList.remove("played"); }, 300);
      });
    });
    render();
  });

  /* 16. Meditation breathing circle (data-meditate) */

  document.querySelectorAll("[data-meditate]").forEach(function (box) {
    var circle = box.querySelector("[data-meditate-circle]");
    var phase = box.querySelector("[data-meditate-phase]");
    var count = box.querySelector("[data-meditate-count]");
    var breathsEl = box.querySelector("[data-meditate-breaths]");
    var wanderMsg = box.querySelector("[data-meditate-wander-message]");
    var wanderCount = box.querySelector("[data-meditate-wander-count]");
    var startBtn = box.querySelector("[data-meditate-start]");
    var stopBtn = box.querySelector("[data-meditate-stop]");
    var wanderBtn = box.querySelector("[data-meditate-wander]");
    var intervalId = null;
    var running = false;
    var mode = "in";
    var seconds = 4;
    var breaths = 0;
    var noticed = 0;

    box.classList.add("interactive");

    function render() {
      if (circle) {
        circle.classList.toggle("breathing-in", running && mode === "in");
      }
      if (phase) {
        phase.textContent = !running
          ? "Press start, and breathe with the circle."
          : mode === "in"
            ? "Breathe in. Cool air through your nose."
            : "Breathe out. Warm air leaving.";
      }
      if (count) {
        count.textContent = running ? String(seconds) : "";
      }
      if (breathsEl) {
        breathsEl.textContent = breaths === 1
          ? "1 breath noticed"
          : breaths + " breaths noticed";
      }
      if (wanderCount) {
        wanderCount.textContent = noticed === 0
          ? ""
          : noticed === 1
            ? "Mind wandered and noticed: 1 time"
            : "Mind wandered and noticed: " + noticed + " times";
      }
      if (startBtn) {
        startBtn.disabled = running;
        startBtn.textContent = running ? "Breathing" : "Breathe with the circle";
      }
    }

    function stop() {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
      running = false;
      mode = "in";
      seconds = 4;
      breaths = 0;
      noticed = 0;
      if (wanderMsg) {
        wanderMsg.textContent = "";
      }
      render();
    }

    if (startBtn) {
      startBtn.addEventListener("click", function () {
        if (running) {
          return;
        }
        running = true;
        mode = "in";
        seconds = 4;
        breaths = 0;
        noticed = 0;
        if (wanderMsg) {
          wanderMsg.textContent = "";
        }
        render();
        intervalId = setInterval(function () {
          seconds -= 1;
          if (seconds <= 0) {
            if (mode === "out") {
              breaths += 1;
            }
            mode = mode === "in" ? "out" : "in";
            seconds = 4;
          }
          render();
        }, 1000);
      });
    }
    if (stopBtn) {
      stopBtn.addEventListener("click", stop);
    }
    if (wanderBtn) {
      wanderBtn.addEventListener("click", function () {
        noticed += 1;
        if (wanderMsg) {
          wanderMsg.textContent = "That is not failure. That is the " +
            "practice working. Noticing is the skill.";
        }
        render();
      });
    }
    render();
  });

  /* 17. Whistle breath comparison (data-whistle) */

  document.querySelectorAll("[data-whistle]").forEach(function (box) {
    var groups = {};
    box.querySelectorAll("[data-whistle-show]").forEach(function (g) {
      groups[g.getAttribute("data-whistle-show")] = g;
    });
    var message = box.querySelector("[data-whistle-message]");
    var messages = {
      steady: "A thin, steady stream. Gentle. Steady. The same speed " +
        "all the way through. That is the one you want.",
      hard: "A big puff. That is blowing out birthday candles, " +
        "not whistling."
    };
    box.classList.add("interactive");
    box.querySelectorAll("[data-whistle-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var which = btn.getAttribute("data-whistle-btn");
        Object.keys(groups).forEach(function (name) {
          groups[name].classList.toggle("shown", name === which);
        });
        if (message) {
          message.textContent = messages[which] || "";
        }
      });
    });
  });

  /* 18. Key card trick (data-magic) */

  document.querySelectorAll("[data-magic]").forEach(function (box) {
    var table = box.querySelector("[data-magic-table]");
    var message = box.querySelector("[data-magic-message]");
    var nextBtn = box.querySelector("[data-magic-next]");
    var resetBtn = box.querySelector("[data-magic-reset]");
    var stage = 0;
    var dealt = [];

    function card(rank, suit, red) {
      return '<div class="magic-card ' + (red ? "red" : "black") + '">' +
        '<span class="rank">' + rank + '</span>' +
        '<span class="suit">' + suit + '</span></div>';
    }
    function cardBack() {
      return '<div class="magic-card magic-back">' +
        '<span class="rank">?</span></div>';
    }
    function pile(label, inner) {
      return '<div class="magic-pile">' + inner +
        '<p class="magic-pile-label">' + label + '</p></div>';
    }
    function say(text) {
      if (message) { message.textContent = text; }
    }

    /* Stages: 0 peek, 1 pick, 2 cut, 3 stack, 4-8 deal the five cards
       in the script's own order, 9 done. */
    var DEAL = [
      { rank: "6", suit: "\u2663", red: false, text: "Six of clubs." },
      { rank: "3", suit: "\u2666", red: true, text: "Three of diamonds." },
      { rank: "10", suit: "\u2665", red: true, text: "Ten of hearts." },
      { rank: "Q", suit: "\u2665", red: true,
        text: "The Queen of Hearts. Your key card. The very next card is theirs." },
      { rank: "7", suit: "\u2660", red: false,
        text: "Flip it over. The seven of spades. That is a real magic " +
          "trick, done with one remembered card and one cut." }
    ];
    var NEXT_LABELS = [
      "Peek at the bottom card",
      "Let your friend pick a card",
      "Cut the deck",
      "Stack the right pile on top",
      "Deal the cards",
      "Deal the next card",
      "Deal the next card",
      "Deal the next card",
      "Flip the next card",
      "Trick done"
    ];
    var MESSAGES = [
      "Peek at the bottom card before the trick starts.",
      "Mine is the Queen of Hearts. That is your key card. Remember it. " +
        "You do not need fast hands. You only need to remember one card.",
      "They look at it and remember it. Say they picked the seven of spades.",
      "Cut the deck into two piles, keeping the half that was on the " +
        "bottom on your right. Your friend puts their card on top " +
        "of the left pile.",
      "Pick up the right pile and set it on top. That is the whole move. " +
        "The key card was the bottom card of the deck, so it is the bottom " +
        "card of the right pile. When you set that pile on top, the Queen " +
        "of Hearts lands directly on top of their card."
    ];

    function render() {
      var html = "";
      if (stage === 0) {
        html = pile("The deck", cardBack());
      } else if (stage === 1) {
        html = pile("The deck", cardBack()) +
          pile("Key card", card("Q", "\u2665", true));
      } else if (stage === 2) {
        html = pile("Key card", card("Q", "\u2665", true)) +
          pile("Friend's card", card("7", "\u2660", false));
      } else if (stage === 3) {
        html = pile("Left pile", card("7", "\u2660", false) + cardBack()) +
          pile("Right pile", cardBack());
      } else if (stage === 4) {
        html = pile("The stack",
          cardBack() + card("Q", "\u2665", true) + card("7", "\u2660", false) +
          cardBack());
      } else {
        html = dealt.map(function (c) {
          return card(c.rank, c.suit, c.red);
        }).join("") + pile("The rest of the deck", cardBack());
      }
      if (table) {
        table.innerHTML = html;
      }
      if (stage < 5) {
        say(MESSAGES[stage]);
      } else if (stage < 10) {
        say(DEAL[stage - 5].text);
      }
      if (nextBtn) {
        nextBtn.disabled = stage >= 9;
        nextBtn.textContent = NEXT_LABELS[stage];
      }
    }

    function advance() {
      if (stage >= 9) {
        return;
      }
      if (stage >= 4) {
        dealt.push(DEAL[stage - 4]);
      }
      stage += 1;
      render();
    }

    function reset() {
      stage = 0;
      dealt = [];
      render();
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", advance);
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", reset);
    }
    box.classList.add("interactive");
    render();
  });

  /* 19. Harmonica hole finder (data-harmonica) */

  document.querySelectorAll("[data-harmonica]").forEach(function (box) {
    var holes = {};
    box.querySelectorAll("[data-harm-hole]").forEach(function (h) {
      holes[h.getAttribute("data-harm-hole")] = h;
    });
    var message = box.querySelector("[data-harm-message]");
    var countBtn = box.querySelector("[data-harm-count]");
    var breatheBtn = box.querySelector("[data-harm-breathe]");
    var resetBtn = box.querySelector("[data-harm-reset]");
    var startMessage = message ? message.textContent : "";
    var countWords = ["One.", "Two.", "Three.", "Four. That is your hole."];
    var counted = 0;
    var selected = null;

    function clearLit() {
      Object.keys(holes).forEach(function (n) {
        holes[n].classList.remove("lit");
      });
    }
    function updateBreathe() {
      if (breatheBtn) {
        breatheBtn.disabled = !(counted === 4 || selected === 4);
      }
    }
    function say(text) {
      if (message) { message.textContent = text; }
    }

    if (countBtn) {
      countBtn.addEventListener("click", function () {
        if (counted >= 4) {
          return;
        }
        counted += 1;
        selected = counted;
        clearLit();
        if (holes[String(counted)]) {
          holes[String(counted)].classList.add("lit");
        }
        say(countWords[counted - 1]);
        if (counted >= 4) {
          countBtn.disabled = true;
          countBtn.textContent = "Counted to four";
        }
        updateBreathe();
      });
    }

    Object.keys(holes).forEach(function (n) {
      holes[n].addEventListener("click", function () {
        selected = parseInt(n, 10);
        clearLit();
        holes[n].classList.add("lit");
        if (selected === 4) {
          say("That is hole four. Breathe in.");
        } else {
          say("That is hole " + n + ". The note you want is hole four.");
        }
        updateBreathe();
      });
    });

    if (breatheBtn) {
      breatheBtn.addEventListener("click", function () {
        if (!(counted === 4 || selected === 4)) {
          say("Find hole four first. Count from the left.");
          return;
        }
        var ctx = getAudioCtx();
        if (ctx) {
          playTone(NOTE_FREQS.D4, ctx.currentTime, 1.5);
        }
        if (holes["4"]) {
          holes["4"].classList.add("found");
        }
        say("On a diatonic harmonica in the key of C, hole four draw is a D. " +
          "Same note, every time.");
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        counted = 0;
        selected = null;
        clearLit();
        if (holes["4"]) {
          holes["4"].classList.remove("found");
        }
        say(startMessage);
        if (countBtn) {
          countBtn.disabled = false;
          countBtn.textContent = "Count from the left";
        }
        updateBreathe();
      });
    }
    updateBreathe();
  });

  /* 20. Ukulele strum (data-ukulele) */

  document.querySelectorAll("[data-ukulele]").forEach(function (box) {
    var message = box.querySelector("[data-uke-message]");
    var strumBtn = box.querySelector("[data-uke-strum]");

    if (strumBtn) {
      strumBtn.addEventListener("click", function () {
        var ctx = getAudioCtx();
        if (ctx) {
          var when = ctx.currentTime;
          ["G4", "C4", "E4", "C5"].forEach(function (note) {
            playTone(NOTE_FREQS[note], when, 1.6);
          });
        }
        if (message) {
          message.textContent = "C major. Four strings ringing together, " +
            "and you only pressed one of them.";
        }
      });
    }
  });

  /* 21. Beatbox kick (data-beatbox) */

  document.querySelectorAll("[data-beatbox]").forEach(function (box) {
    var puhBtn = box.querySelector("[data-beatbox-puh]");
    var patternBtn = box.querySelector("[data-beatbox-pattern]");
    var beats = Array.prototype.slice.call(
      box.querySelectorAll("[data-beatbox-beat]"));
    var countEl = box.querySelector("[data-beatbox-count]");
    var message = box.querySelector("[data-beatbox-message]");
    var kicks = 0;
    var patternRunning = false;

    function renderCount() {
      if (countEl) {
        countEl.textContent = kicks === 1 ? "1 kick" : kicks + " kicks";
      }
    }
    function lightBeat(n) {
      beats.forEach(function (b, i) {
        b.classList.toggle("current", i === n - 1);
      });
    }
    function kick(beatNum) {
      playThump();
      kicks += 1;
      renderCount();
      if (beatNum) {
        lightBeat(beatNum);
      }
      if (puhBtn) {
        puhBtn.classList.add("hit");
        setTimeout(function () { puhBtn.classList.remove("hit"); }, 140);
      }
    }

    if (puhBtn) {
      puhBtn.addEventListener("click", function () {
        lightBeat(0);
        kick(0);
        if (message) {
          message.textContent = "Press, pop, and you hear a boom.";
        }
      });
    }

    if (patternBtn) {
      patternBtn.addEventListener("click", function () {
        if (patternRunning) {
          return;
        }
        patternRunning = true;
        patternBtn.disabled = true;
        patternBtn.textContent = "Kicks playing";
        var beat = 0;
        var timer = setInterval(function () {
          beat += 1;
          kick(beat);
          if (beat >= 4) {
            clearInterval(timer);
            patternRunning = false;
            patternBtn.disabled = false;
            patternBtn.textContent = "Play four kicks on a beat";
            if (message) {
              message.textContent = "Four kicks, one after another. That " +
                "count of four is the skeleton of most songs " +
                "you have ever heard.";
            }
          }
        }, 1000);
      });
    }
    renderCount();
  });

  /* 22. Poetry word-by-word image (data-poetry) */

  document.querySelectorAll("[data-poetry]").forEach(function (box) {
    var words = Array.prototype.slice.call(
      box.querySelectorAll(".poetry-word"));
    var count = box.querySelector("[data-poetry-count]");
    var message = box.querySelector("[data-poetry-message]");
    var nextBtn = box.querySelector("[data-poetry-next]");
    var resetBtn = box.querySelector("[data-poetry-reset]");
    var shown = 0;
    box.classList.add("interactive");

    function render() {
      words.forEach(function (word, i) {
        word.classList.toggle("shown", i < shown);
      });
      if (count) {
        count.textContent = shown === 0
          ? "0 of " + words.length + " words"
          : shown + " of " + words.length + " words";
      }
      if (message) {
        message.textContent = shown >= words.length
          ? "One image is a poem."
          : "";
      }
      if (nextBtn) {
        nextBtn.disabled = shown >= words.length;
        nextBtn.textContent = shown >= words.length
          ? "The whole image"
          : "Add the next word";
      }
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (shown < words.length) {
          shown += 1;
          render();
        }
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        shown = 0;
        render();
      });
    }
    render();
  });

  /* 23. Run-walk plan timer (data-runwalk) */

  document.querySelectorAll("[data-runwalk]").forEach(function (box) {
    var phaseEl = box.querySelector("[data-runwalk-phase]");
    var roundEl = box.querySelector("[data-runwalk-round]");
    var display = box.querySelector("[data-runwalk-display]");
    var message = box.querySelector("[data-runwalk-message]");
    var startBtn = box.querySelector("[data-runwalk-start]");
    var stopBtn = box.querySelector("[data-runwalk-stop]");
    var RUN_MSG = "Jog easy, at a pace where you could still talk. " +
      "Stand tall, shoulders down, arms bent and loose, swinging a " +
      "little. Take short steps, and land under your body, not way out " +
      "in front. Breathe in through the nose, out through the mouth.";
    var WALK_MSG = "Walk, nice and easy, until the breathing settles. " +
      "The walk is not cheating. The walk is the plan.";
    var PHASES = [
      { kind: "Run", msg: RUN_MSG },
      { kind: "Walk", msg: WALK_MSG },
      { kind: "Run", msg: RUN_MSG },
      { kind: "Walk", msg: WALK_MSG },
      { kind: "Run", msg: RUN_MSG },
      { kind: "Walk", msg: WALK_MSG }
    ];
    var intervalId = null;
    var running = false;
    var phaseIndex = 0;
    var secondsLeft = 60;

    function show(seconds) {
      if (!display) { return; }
      var m = Math.floor(seconds / 60);
      var s = seconds % 60;
      display.textContent = m + ":" + (s < 10 ? "0" + s : s);
    }

    function render() {
      if (!running) {
        return;
      }
      var phase = PHASES[phaseIndex];
      if (phaseEl) {
        phaseEl.textContent = phase.kind;
      }
      if (roundEl) {
        roundEl.textContent = "Round " +
          (Math.floor(phaseIndex / 2) + 1) + " of 3";
      }
      if (message) {
        message.textContent = phase.msg;
      }
      show(secondsLeft);
    }

    function stop() {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
      running = false;
      phaseIndex = 0;
      secondsLeft = 60;
      if (phaseEl) {
        phaseEl.textContent = "Ready when you are.";
      }
      if (roundEl) {
        roundEl.textContent = "";
      }
      if (message) {
        message.textContent = "Jog easy, at a pace where you could " +
          "still talk. Short steps, land under your body.";
      }
      show(60);
      if (startBtn) {
        startBtn.disabled = false;
        startBtn.textContent = "Start the plan";
      }
    }

    function finish() {
      stop();
      if (phaseEl) {
        phaseEl.textContent = "Plan done.";
      }
      if (roundEl) {
        roundEl.textContent = "3 rounds finished";
      }
      if (message) {
        message.textContent = "That is six to nine minutes out your " +
          "front door, and you have run three minutes of it.";
      }
      if (startBtn) {
        startBtn.textContent = "Run the plan again";
      }
    }

    if (startBtn) {
      startBtn.addEventListener("click", function () {
        if (running) {
          return;
        }
        running = true;
        phaseIndex = 0;
        secondsLeft = 60;
        startBtn.disabled = true;
        startBtn.textContent = "Plan running";
        render();
        intervalId = setInterval(function () {
          secondsLeft -= 1;
          if (secondsLeft <= 0) {
            phaseIndex += 1;
            if (phaseIndex >= PHASES.length) {
              finish();
              return;
            }
            secondsLeft = 60;
          }
          render();
        }, 1000);
      });
    }
    if (stopBtn) {
      stopBtn.addEventListener("click", stop);
    }
    show(60);
  });

  /* 24. Flat and meant line (data-acting) */

  document.querySelectorAll("[data-acting]").forEach(function (box) {
    var line = box.querySelector("[data-acting-line]");
    var message = box.querySelector("[data-acting-message]");
    var flatBtn = box.querySelector("[data-acting-flat]");
    var meantBtn = box.querySelector("[data-acting-meant]");

    function sayFlat() {
      if (line) {
        line.classList.remove("meant");
        line.classList.add("flat");
      }
      if (message) {
        message.textContent = "Nothing wrong with the words but " +
          "nothing true in them.";
      }
    }

    function sayMeant() {
      if (line) {
        line.classList.remove("flat");
        line.classList.add("meant");
      }
      if (message) {
        message.textContent = "The words did not change. The meaning " +
          "did. That is acting.";
      }
    }

    if (flatBtn) {
      flatBtn.addEventListener("click", sayFlat);
    }
    if (meantBtn) {
      meantBtn.addEventListener("click", sayMeant);
    }
  });
})();
