document.addEventListener("DOMContentLoaded", function () {
  var songs = [
    {
      id: 0,
      title: "Mahiye Jinna Sohna",
      artist: "Darshan Raval",
      duration: "3:33",
      sec: 213,
      img: "./assets/card2img.jpeg",
    },
    {
      id: 1,
      title: "Top 50 - Global",
      artist: "Spotify",
      duration: "4:12",
      sec: 252,
      img: "./assets/card1img.jpeg",
    },
    {
      id: 2,
      title: "Trending Hits",
      artist: "Various Artists",
      duration: "3:45",
      sec: 225,
      img: "./assets/card3img.jpeg",
    },
    {
      id: 3,
      title: "Chill Vibes",
      artist: "Lo-Fi Beats",
      duration: "5:01",
      sec: 301,
      img: "./assets/card4img.jpeg",
    },
    {
      id: 4,
      title: "Top Songs - Global",
      artist: "Spotify Charts",
      duration: "3:22",
      sec: 202,
      img: "./assets/card5img.jpeg",
    },
    {
      id: 5,
      title: "Top Songs - India",
      artist: "Spotify India",
      duration: "4:55",
      sec: 295,
      img: "./assets/card6img.jpeg",
    },
  ];

  var cur = 0;
  var playing = false;
  var time = 0;
  var interval = null;
  var playlists = [];
  var plId = 0;
  var activePl = null;

  var $ = function (s) {
    return document.querySelector(s);
  };
  var $$ = function (s) {
    return document.querySelectorAll(s);
  };

  var pb = $("#progress-bar");
  var ctEl = $("#current-time");
  var ttEl = $("#total-time");
  var pTitle = $("#player-song-title");
  var pArtist = $("#player-artist");
  var pImg = $("#player-album-img");
  var hBtn = $("#heart-btn");
  var hIcon = $("#heart-icon");
  var playBtn = $("#play-btn");
  var playIc = $("#play-icon");
  var prevB = $("#prev-btn");
  var nextB = $("#next-btn");
  var shufB = $("#shuffle-btn");
  var repB = $("#repeat-btn");
  var vBar = $("#volume-bar");
  var vBtn = $("#volume-btn");
  var vIcon = $("#volume-icon");
  var sInput = $("#search-input");
  var sRes = $("#search-results");
  var sidebar = $("#sidebar");
  var sOverlay = $("#sidebar-overlay");
  var libEmpty = $("#library-empty");
  var libPl = $("#library-playlists");
  var modal = $("#modal-overlay");
  var plInput = $("#playlist-name-input");
  var addModal = $("#add-song-modal-overlay");
  var addList = $("#add-song-list");
  var plName = $("#playlist-name");
  var plMeta = $("#playlist-meta");
  var plTracks = $("#playlist-tracks");
  var mainC = $("#main-content");
  var secHome = $("#section-home");
  var secPl = $("#section-playlist");
  var secPod = $("#section-podcasts");

  function fmt(s) {
    return (
      Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + Math.floor(s % 60)
    );
  }

  function toast(m) {
    var c = $("#toast-container");
    var t = document.createElement("div");
    t.className = "toast";
    t.textContent = m;
    c.appendChild(t);
    requestAnimationFrame(function () {
      t.classList.add("show");
    });
    setTimeout(function () {
      t.classList.remove("show");
      setTimeout(function () {
        t.remove();
      }, 300);
    }, 2200);
  }

  function plCount(n) {
    return n + " song" + (n !== 1 ? "s" : "");
  }

  var h = new Date().getHours();
  $("#greeting").textContent =
    h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";

  function load(i) {
    var s = songs[i];
    cur = i;
    pTitle.textContent = s.title;
    pArtist.textContent = s.artist;
    pImg.src = s.img;
    ttEl.textContent = s.duration;
    time = 0;
    pb.value = 0;
    ctEl.textContent = "0:00";
    hBtn.classList.remove("liked");
    hIcon.className = "fa-regular fa-heart";
  }

  function toggle() {
    playing = !playing;
    if (playing) {
      playIc.className = "fa-solid fa-pause";
      start();
    } else {
      playIc.className = "fa-solid fa-play";
      stop();
    }
  }

  function start() {
    stop();
    interval = setInterval(function () {
      if (time >= songs[cur].sec) {
        next();
        return;
      }
      time++;
      pb.value = (time / songs[cur].sec) * 100;
      ctEl.textContent = fmt(time);
    }, 1000);
  }

  function stop() {
    clearInterval(interval);
    interval = null;
  }

  function next() {
    stop();
    cur = (cur + 1) % songs.length;
    load(cur);
    if (playing) start();
  }

  function prev() {
    stop();
    if (time > 3) {
      time = 0;
      pb.value = 0;
      ctEl.textContent = "0:00";
      if (playing) start();
      return;
    }
    cur = (cur - 1 + songs.length) % songs.length;
    load(cur);
    if (playing) start();
  }

  function play(i) {
    load(i);
    playing = true;
    playIc.className = "fa-solid fa-pause";
    start();
    toast("Now playing: " + songs[i].title);
  }

  playBtn.addEventListener("click", toggle);
  prevB.addEventListener("click", prev);
  nextB.addEventListener("click", next);

  pb.addEventListener("input", function () {
    time = Math.floor((pb.value / 100) * songs[cur].sec);
    ctEl.textContent = fmt(time);
  });

  shufB.addEventListener("click", function () {
    shufB.classList.toggle("active");
    toast(shufB.classList.contains("active") ? "Shuffle on" : "Shuffle off");
  });

  repB.addEventListener("click", function () {
    repB.classList.toggle("active");
    toast(repB.classList.contains("active") ? "Repeat on" : "Repeat off");
  });

  hBtn.addEventListener("click", function () {
    hBtn.classList.toggle("liked");
    hIcon.classList.toggle("fa-regular");
    hIcon.classList.toggle("fa-solid");
    toast(
      hBtn.classList.contains("liked")
        ? "Added to Liked Songs"
        : "Removed from Liked Songs",
    );
  });

  var savedVol = 70;

  vBtn.addEventListener("click", function () {
    if (parseInt(vBar.value) > 0) {
      savedVol = vBar.value;
      vBar.value = 0;
      volIc(0);
    } else {
      vBar.value = savedVol;
      volIc(savedVol);
    }
  });

  vBar.addEventListener("input", function () {
    volIc(vBar.value);
  });

  function volIc(v) {
    vIcon.className =
      "fa-solid " +
      (v == 0
        ? "fa-volume-xmark"
        : v < 50
          ? "fa-volume-low"
          : "fa-volume-high");
  }

  document.addEventListener("click", function (e) {
    var c = e.target.closest(".card[data-song-index]");
    if (c) play(parseInt(c.getAttribute("data-song-index")));
  });

  sInput.addEventListener("input", function () {
    var q = sInput.value.toLowerCase().trim();
    sRes.innerHTML = "";

    if (!q) {
      sRes.classList.remove("visible");
      return;
    }

    var m = songs.filter(function (s) {
      return (
        s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q)
      );
    });

    if (!m.length) {
      var d = document.createElement("div");
      d.className = "search-result-item no-result";
      d.textContent = "No results found";
      sRes.appendChild(d);
    } else {
      m.forEach(function (s) {
        var it = document.createElement("div");
        it.className = "search-result-item";
        it.innerHTML =
          '<img src="' +
          s.img +
          '" alt="' +
          s.title +
          '"><div class="search-result-info"><span class="search-result-title">' +
          s.title +
          '</span><span class="search-result-artist">' +
          s.artist +
          "</span></div>";

        it.addEventListener("click", function () {
          play(s.id);
          sInput.value = "";
          sRes.innerHTML = "";
          sRes.classList.remove("visible");
        });

        sRes.appendChild(it);
      });
    }

    sRes.classList.add("visible");
  });

  sInput.addEventListener("blur", function () {
    setTimeout(function () {
      sRes.classList.remove("visible");
    }, 200);
  });

  function showSec(name) {
    secHome.classList.remove("active");
    secPl.classList.remove("active");
    secPod.classList.remove("active");

    if (name === "home") {
      secHome.classList.add("active");
    } else if (name === "playlist") {
      secPl.classList.add("active");
    } else if (name === "podcasts") {
      secPod.classList.add("active");
    } else if (name === "search") {
      secHome.classList.add("active");
      sInput.focus();
    } else if (name === "library") {
      openSB();
      return;
    }

    $$(".nav-option").forEach(function (o) {
      o.classList.remove("nav-active");
    });

    var n = $('.nav-option[data-section="' + name + '"]');
    if (n) n.classList.add("nav-active");

    $$(".mob-nav-item").forEach(function (o) {
      o.classList.remove("active");
    });

    var mb = $('.mob-nav-item[data-section="' + name + '"]');
    if (mb) mb.classList.add("active");

    mainC.scrollTo(0, 0);
  }

  $$(".nav .nav-option[data-section]").forEach(function (o) {
    o.addEventListener("click", function () {
      showSec(o.getAttribute("data-section"));
      closeSB();
    });
  });

  $$(".mob-nav-item").forEach(function (b) {
    b.addEventListener("click", function () {
      showSec(b.getAttribute("data-section"));
    });
  });

  $("#browse-podcasts-btn").addEventListener("click", function () {
    showSec("podcasts");
    toast("Browsing podcasts");
  });

  function openSB() {
    sidebar.classList.add("open");
    sOverlay.classList.add("visible");
  }

  function closeSB() {
    sidebar.classList.remove("open");
    sOverlay.classList.remove("visible");
  }

  $("#hamburger-btn").addEventListener("click", openSB);
  $("#sidebar-close-btn").addEventListener("click", closeSB);
  sOverlay.addEventListener("click", closeSB);

  function openModal() {
    plInput.value = "";
    modal.classList.add("visible");
    setTimeout(function () {
      plInput.focus();
    }, 100);
  }

  function closeModal() {
    modal.classList.remove("visible");
  }

  function createPl(name) {
    if (!name || !name.trim()) name = "My Playlist #" + (playlists.length + 1);
    var p = { id: plId++, name: name.trim(), songs: [] };
    playlists.push(p);
    renderLib();
    closeModal();
    toast("Playlist created: " + p.name);
    openPlDetail(p.id);
  }

  function delPl(id) {
    playlists = playlists.filter(function (p) {
      return p.id !== id;
    });
    renderLib();
    showSec("home");
    toast("Playlist deleted");
  }

  function getPl(id) {
    return playlists.find(function (p) {
      return p.id === id;
    });
  }

  function renderLib() {
    libPl.innerHTML = "";

    if (!playlists.length) {
      libEmpty.style.display = "block";
      return;
    }

    libEmpty.style.display = "none";

    playlists.forEach(function (p) {
      var it = document.createElement("div");
      it.className = "playlist-item";
      it.innerHTML =
        '<div class="playlist-item-icon"><i class="fa-solid fa-music"></i></div><div class="playlist-item-info"><div class="playlist-item-name">' +
        p.name +
        '</div><div class="playlist-item-meta">Playlist - ' +
        plCount(p.songs.length) +
        "</div></div>";

      it.addEventListener("click", function () {
        openPlDetail(p.id);
        closeSB();
      });

      libPl.appendChild(it);
    });
  }

  $("#create-playlist-btn").addEventListener("click", openModal);
  $("#create-playlist-sidebar-btn").addEventListener("click", openModal);
  $("#modal-cancel-btn").addEventListener("click", closeModal);
  $("#modal-create-btn").addEventListener("click", function () {
    createPl(plInput.value);
  });
  plInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") createPl(plInput.value);
  });
  modal.addEventListener("click", function (e) {
    if (e.target === modal) closeModal();
  });

  function openPlDetail(id) {
    activePl = id;
    var p = getPl(id);
    if (!p) return;
    plName.textContent = p.name;
    plMeta.textContent = plCount(p.songs.length);
    renderTracks(p);
    showSec("playlist");
  }

  function renderTracks(p) {
    plTracks.innerHTML = "";

    if (!p.songs.length) {
      plTracks.innerHTML =
        '<div class="playlist-empty-msg"><i class="fa-solid fa-music"></i><p>This playlist is empty</p><p class="sub">Find songs to add using the + button above or search</p></div>';
      return;
    }

    p.songs.forEach(function (sid, i) {
      var s = songs[sid];
      if (!s) return;

      var r = document.createElement("div");
      r.className = "track-row";
      r.innerHTML =
        '<span class="track-num">' +
        (i + 1) +
        '</span><span class="track-play-icon"><i class="fa-solid fa-play"></i></span><img class="track-img" src="' +
        s.img +
        '" alt="' +
        s.title +
        '"><div class="track-info"><div class="track-name">' +
        s.title +
        '</div><div class="track-artist">' +
        s.artist +
        '</div></div><span class="track-duration">' +
        s.duration +
        '</span><button class="track-remove" title="Remove"><i class="fa-solid fa-xmark"></i></button>';

      r.addEventListener("click", function (e) {
        if (!e.target.closest(".track-remove")) play(sid);
      });

      r.querySelector(".track-remove").addEventListener("click", function () {
        p.songs.splice(i, 1);
        renderTracks(p);
        plMeta.textContent = plCount(p.songs.length);
        renderLib();
        toast("Removed from " + p.name);
      });

      plTracks.appendChild(r);
    });
  }

  $("#delete-playlist-btn").addEventListener("click", function () {
    if (activePl !== null) {
      var p = getPl(activePl);
      if (p && confirm('Delete playlist "' + p.name + '"?')) {
        delPl(activePl);
        activePl = null;
      }
    }
  });

  $("#play-playlist-btn").addEventListener("click", function () {
    var p = getPl(activePl);
    if (p && p.songs.length) play(p.songs[0]);
    else toast("Playlist is empty");
  });

  $("#add-to-playlist-btn").addEventListener("click", function () {
    var p = getPl(activePl);
    if (!p) return;

    addList.innerHTML = "";

    songs.forEach(function (s) {
      var has = p.songs.indexOf(s.id) !== -1;
      var r = document.createElement("div");
      r.className = "add-song-row";
      r.innerHTML =
        '<img src="' +
        s.img +
        '" alt="' +
        s.title +
        '"><div class="add-song-row-info"><div class="add-song-row-title">' +
        s.title +
        '</div><div class="add-song-row-artist">' +
        s.artist +
        '</div></div><button class="btn-outline' +
        (has ? " added" : "") +
        '">' +
        (has ? "Added" : "Add") +
        "</button>";

      r.querySelector(".btn-outline").addEventListener("click", function () {
        var idx = p.songs.indexOf(s.id);
        if (idx === -1) {
          p.songs.push(s.id);
          this.textContent = "Added";
          this.classList.add("added");
          toast("Added: " + s.title);
        } else {
          p.songs.splice(idx, 1);
          this.textContent = "Add";
          this.classList.remove("added");
          toast("Removed: " + s.title);
        }
      });

      addList.appendChild(r);
    });

    addModal.classList.add("visible");
  });

  $("#add-song-done-btn").addEventListener("click", function () {
    addModal.classList.remove("visible");
    var p = getPl(activePl);
    if (p) {
      renderTracks(p);
      plMeta.textContent = plCount(p.songs.length);
      renderLib();
    }
  });

  addModal.addEventListener("click", function (e) {
    if (e.target === addModal) $("#add-song-done-btn").click();
  });

  document.addEventListener("keydown", function (e) {
    if (document.activeElement.tagName === "INPUT") return;
    switch (e.code) {
      case "Space":
        e.preventDefault();
        toggle();
        break;
      case "ArrowRight":
        e.preventDefault();
        next();
        if (!playing) toggle();
        break;
      case "ArrowLeft":
        e.preventDefault();
        prev();
        break;
      case "ArrowUp":
        e.preventDefault();
        vBar.value = Math.min(100, parseInt(vBar.value) + 10);
        volIc(vBar.value);
        break;
      case "ArrowDown":
        e.preventDefault();
        vBar.value = Math.max(0, parseInt(vBar.value) - 10);
        volIc(vBar.value);
        break;
      case "KeyM":
        vBtn.click();
        break;
    }
  });

  var ep = $("#explore-premium-btn");
  if (ep)
    ep.addEventListener("click", function () {
      toast("Premium features coming soon");
    });

  var ia = $("#install-app-btn");
  if (ia)
    ia.addEventListener("click", function () {
      toast("App install not available in web version");
    });

  load(0);
  renderLib();
});
