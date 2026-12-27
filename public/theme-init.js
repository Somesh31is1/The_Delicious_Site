try {
  if (localStorage.getItem("tds.theme") === "dark") {
    document.documentElement.dataset.theme = "dark";
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", "#130e0b");
  }
} catch (_) {}
