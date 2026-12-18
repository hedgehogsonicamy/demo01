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
  // （「視差効果を減らす」設定ではアニメーションせず即時に開閉。
  //   JSが動かない環境ではブラウザ標準の開閉＋ name="faq" で同時1件）
  var FAQ_DURATION = 500; // ms
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // 同時に開くのは1件だけ（他を開いたら、開いていたものはアニメーションで閉じる）
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('.sec07-item'));

  faqItems.forEach(function (item) {
    var summary = item.querySelector('.sec07-q');
    var answer = item.querySelector('.sec07-a');
    var anim = null;
    if (!summary || !answer || !answer.animate) return;

    // HTML の name="faq"（JSなしでも同時1件にするための指定）は、
    // ブラウザが他の項目を即座に閉じてしまいアニメーションと衝突するため外し、JSで制御する
    item.removeAttribute('name');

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

    function isOpen() {
      return item.open && !item.classList.contains('is-closing');
    }

    function close() {
      if (!isOpen()) return;
      if (reduceMotion.matches) {
        item.open = false;
        return;
      }
      item.classList.add('is-closing');
      run(answer.getBoundingClientRect().height, 0, function () {
        item.open = false;
        item.classList.remove('is-closing');
      });
    }

    function open() {
      // 開いている他の項目を閉じる
      faqItems.forEach(function (other) {
        if (other !== item && other.faqClose) other.faqClose();
      });
      // 閉じている途中で押された場合は、その高さから開き直す
      var wasClosing = item.classList.contains('is-closing');
      var current = answer.getBoundingClientRect().height;
      item.classList.remove('is-closing');
      item.open = true;
      if (reduceMotion.matches) return;
      run(wasClosing ? current : 0, answer.scrollHeight);
    }

    item.faqClose = close;

    summary.addEventListener('click', function (e) {
      e.preventDefault();
      if (isOpen()) close();
      else open();
    });
  });

  // Web予約フォーム（自主制作デモのため送信しない）
  var form = document.querySelector('.sec09-form');
  if (form) {
    var result = form.querySelector('.sec09-result');
    var fields = form.querySelectorAll('.sec09-input[required]');

    // 項目ごとのエラー文言
    function errorText(el) {
      var v = el.validity;
      if (v.valid) return '';
      var name = el.closest('.sec09-field').querySelector('.sec09-label').firstChild.textContent.trim();
      if (v.valueMissing) return el.tagName === 'SELECT' ? name + 'を選択してください。' : name + 'を入力してください。';
      if (v.typeMismatch && el.type === 'email') return 'メールアドレスの形式（例：example@mail.com）で入力してください。';
      return name + 'の入力内容をご確認ください。';
    }

    // 1項目を検査し、エラー欄と aria-invalid を更新
    function check(el) {
      var msg = errorText(el);
      var box = document.getElementById(el.getAttribute('aria-describedby'));
      if (box) box.textContent = msg;
      if (msg) el.setAttribute('aria-invalid', 'true');
      else el.removeAttribute('aria-invalid');
      return !msg;
    }

    fields.forEach(function (el) {
      // エラー表示中の項目は、入力しなおしたらその場で再検査
      el.addEventListener('input', function () {
        if (el.getAttribute('aria-invalid') === 'true') check(el);
      });
      el.addEventListener('change', function () {
        if (el.getAttribute('aria-invalid') === 'true') check(el);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      result.textContent = '';
      var first = null;
      fields.forEach(function (el) {
        if (!check(el) && !first) first = el;
      });
      if (first) {
        // 最初のエラー項目を、ラベル・入力欄・エラー文が見える位置（画面中央）へ
        first.closest('.sec09-field').scrollIntoView({
          behavior: reduceMotion.matches ? 'auto' : 'smooth',
          block: 'center'
        });
        first.focus({ preventScroll: true });
        return;
      }
      result.textContent = 'デモのため送信は行われません。ご確認ありがとうございました。';
    });
  }
})();
