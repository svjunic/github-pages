(() => {
  if (typeof Swiper === "undefined") {
    document.querySelector("#load-error").hidden = false;
    return;
  }
  const group = Number(document.body.dataset.group);
  const useCurrent = document.body.dataset.current === "true";
  const custom = document.body.dataset.pagination === "custom";
  const customPagination = document.querySelector(".custom-pagination");
  const usePressed = customPagination?.matches("ul");
  const swiper = new Swiper(".swiper", {
    effect: document.body.dataset.effect || "slide",
    fadeEffect: { crossFade: true },
    slidesPerView: 1,
    slidesPerGroup: 1,
    spaceBetween: 16,
    speed: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 350,
    loop: false,
    autoplay: {
      enabled: true,
      delay: 3000,
      disableOnInteraction: false,
      stopOnLastSlide: false,
      waitForTransition: false,
    },
    watchSlidesProgress: true,
    breakpoints: { 768: { slidesPerView: group, slidesPerGroup: group } },
    navigation: { prevEl: ".previous", nextEl: ".next" },
    pagination: custom ? false : {
      el: ".swiper-pagination",
      clickable: true,
      renderBullet(index, className) {
        return `<button type="button" class="${className}" aria-label="グループ${index + 1}を表示">${index + 1}</button>`;
      },
    },
    a11y: {
      enabled: true,
      prevSlideMessage: "前のグループを表示",
      nextSlideMessage: "次のグループを表示",
      firstSlideMessage: "最初のグループです",
      lastSlideMessage: "最後のグループです",
      slideLabelMessage: "全{{slidesLength}}枚中{{index}}枚目",
      containerRoleDescriptionMessage: "カルーセル",
      itemRoleDescriptionMessage: "スライド",
    },
  });
  const autoplayToggle = document.querySelector(".autoplay-toggle");
  function stopAutoplay() {
    swiper.autoplay.stop();
    autoplayToggle.textContent = "自動再生を開始";
  }
  autoplayToggle.addEventListener("click", () => {
    if (swiper.autoplay.running) {
      stopAutoplay();
    } else {
      swiper.autoplay.start();
      autoplayToggle.textContent = "自動再生を停止";
    }
  });
  if (usePressed) {
    function setTabStop(button) {
      customPagination.querySelector('button[tabindex="0"]').tabIndex = -1;
      button.tabIndex = 0;
    }
    customPagination.addEventListener("focusin", (event) => {
      setTabStop(event.target);
      stopAutoplay();
    });
    customPagination.addEventListener("focusout", (event) => {
      if (!customPagination.contains(event.relatedTarget)) {
        setTabStop(customPagination.querySelector('button[aria-pressed="true"]'));
      }
    });
    customPagination.addEventListener("keydown", (event) => {
      const item = event.target.parentElement;
      let neighbor;
      if (event.key === "ArrowLeft") neighbor = item.previousElementSibling;
      else if (event.key === "ArrowRight") neighbor = item.nextElementSibling;
      else return;
      event.preventDefault();
      neighbor?.firstElementChild.focus();
    });
  }
  function syncState() {
    // Register after construction so Swiper's a11y handler runs first.
    if (custom) {
      const el = customPagination;
      const groupSize = Number(swiper.params.slidesPerGroup);
      const count = Math.ceil(swiper.slides.length / groupSize);
      const activeGroup = Math.floor(swiper.activeIndex / groupSize);
      let restoreFocus = false;
      if (el.children.length !== count) {
        restoreFocus = usePressed && el.contains(document.activeElement);
        el.replaceChildren(...Array.from({ length: count }, (_, index) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "swiper-pagination-bullet";
          button.textContent = index + 1;
          button.addEventListener("click", () => swiper.slideTo(index * groupSize));
          if (usePressed) {
            const item = document.createElement("li");
            item.append(button);
            return item;
          }
          return button;
        }));
      }
      const buttons = el.querySelectorAll("button");
      const tabStop = el.contains(document.activeElement) ? document.activeElement : buttons[activeGroup];
      buttons.forEach((button, index) => {
        const active = index === activeGroup;
        const start = index * groupSize + 1;
        const end = Math.min(swiper.slides.length, start + groupSize - 1);
        const range = start === end ? String(start) : `${start}〜${end}`;
        const label = `スライド${range}${usePressed && active ? "、表示中" : "を表示"}`;
        if (button.getAttribute("aria-label") !== label) {
          button.setAttribute("aria-label", label);
        }
        button.classList.toggle("swiper-pagination-bullet-active", active);
        if (usePressed && button.getAttribute("aria-pressed") !== String(active)) {
          button.setAttribute("aria-pressed", String(active));
        }
        if (usePressed) button.tabIndex = button === tabStop ? 0 : -1;
      });
      if (restoreFocus) buttons[activeGroup].focus({ preventScroll: true });
    } else {
      swiper.pagination.bullets.each((bullet) => {
        if (!useCurrent) bullet.removeAttribute("aria-current");
      });
    }
    const start = swiper.activeIndex + 1;
    const end = Math.min(swiper.slides.length, start + Number(swiper.params.slidesPerView) - 1);
    document.querySelector("#status").textContent =
      `表示中：${start}〜${end}枚目 / 全${swiper.slides.length}枚（${swiper.params.slidesPerGroup}枚送り）`;
  }
  swiper.on("paginationUpdate", syncState);
  swiper.on("resize", syncState);
  if (custom) swiper.on("slideChange", syncState);
  syncState();
})();
