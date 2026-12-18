/*==============================================
  Hair Salon Lino LP（バニラJS）
==============================================*/
(function () {
  'use strict';

  var html = document.documentElement;
  var menuBtn = document.querySelector('.sp-menu-btn');
  var gnavi = document.getElementById('gnavi');

  // SP ドロワー（.sp-menu-btn → html.is-open でトグル）
  function setMenu(open) {
    html.classList.toggle('is-open', open);
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    }
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(!html.classList.contains('is-open'));
    });
  }

  // ナビのリンクを押したら閉じる
  if (gnavi) {
    gnavi.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
  }

  // メニュー外クリック・Escで閉じる
  document.addEventListener('click', function (e) {
    if (html.classList.contains('is-open') && !e.target.closest('.header')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && html.classList.contains('is-open')) {
      setMenu(false);
      menuBtn.focus();
    }
  });

  // よくある質問：開閉をゆっくりアニメーションさせる
  // （JSが動かない環境や「視差効果を減らす」設定では標準の即時開閉のまま）
  var FAQ_DURATION = 500; // ms
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.sec07-item').forEach(function (item) {
    var summary = item.querySelector('.sec07-q');
    var answer = item.querySelector('.sec07-a');
    var anim = null;
    if (!summary || !answer || !answer.animate) return;

    function run(from, to, onDone) {
      if (anim) anim.cancel();
      answer.style.overflow = 'hidden';
      // 下余白（padding-bottom）も一緒に 0 まで縮める
      var pb = parseFloat(getComputedStyle(answer).paddingBottom) || 0;
      function frame(h) {
        return { height: h + 'px', paddingBottom: (h === 0 ? 0 : pb) + 'px', opacity: h === 0 ? 0 : 1 };
      }
      anim = answer.animate(
        [frame(from), frame(to)],
        { duration: FAQ_DURATION, easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)' }
      );
      anim.onfinish = function () {
        anim = null;
        answer.style.overflow = '';
        if (onDone) onDone();
      };
    }

    summary.addEventListener('click', function (e) {
      if (reduceMotion.matches) return;
      e.preventDefault();
      var current = answer.getBoundingClientRect().height;

      if (item.open && !item.classList.contains('is-closing')) {
        // 閉じる
        item.classList.add('is-closing');
        run(current, 0, function () {
          item.open = false;
          item.classList.remove('is-closing');
        });
      } else {
        // 開く（閉じている途中で押された場合はその高さから開き直す）
        var wasClosing = item.classList.contains('is-closing');
        item.classList.remove('is-closing');
        item.open = true;
        var target = answer.scrollHeight;
        run(wasClosing ? current : 0, target);
      }
    });
  });

  // Web予約フォーム（自主制作デモのため送信しない）
  var form = document.querySelector('.sec09-form');
  if (form) {
    var result = form.querySelector('.sec09-result');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        var invalid = form.querySelector(':invalid');
        result.textContent = '必須項目をご入力ください。';
        if (invalid) invalid.focus();
        return;
      }
      result.textContent = 'デモのため送信は行われません。ご確認ありがとうございました。';
    });
  }
})();
