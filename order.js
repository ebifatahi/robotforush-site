(function () {
  var form = document.getElementById('order-form');
  if (!form) return;
  var box = document.getElementById('order-result');
  var out = document.getElementById('order-text');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements['name'].value.trim();
    var mobile = form.elements['mobile'].value.trim();
    var plan = form.elements['plan'].value;
    out.value = 'سلام، می‌خواهم شروع کنم.\nنام: ' + name +
                '\nموبایل: ' + mobile + '\nپلن: ' + plan;
    box.hidden = false;
    out.select();
  });
})();
