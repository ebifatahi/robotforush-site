(function () {
  function toPersian(n) {
    return String(n).replace(/[0-9]/g, function (d) {
      return "۰۱۲۳۴۵۶۷۸۹"[d];
    });
  }

  fetch("/data/booking-prices.json", { cache: "no-store" })
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function (data) {
      document.querySelectorAll("span.amount[data-index]").forEach(function (el) {
        var plan = data.plans[Number(el.getAttribute("data-index"))];
        if (!plan || !plan.monthly) return;
        el.textContent = toPersian(Math.round(plan.monthly / 1000)) + " هزار تومان";
      });
    })
    .catch(function () {
      // If loading fails, the prices already written in the HTML stay visible.
    });
})();
