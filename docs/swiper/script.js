(() => {
  if (typeof Swiper === "undefined") {
    document.querySelector("#load-error").hidden = false;
    return;
  }
  const group = Number(document.body.dataset.group);
  const useCurrent = document.body.dataset.current === "true";
  const custom = document.body.dataset.pagination === "custom";
  const customPagination = document.querySelector(".custom-pagination");
  const useSelected = customPagination?.matches('[role="listbox"]');
  const useList = customPagination?.matches('[role="list"]');
  const usePressed = useList && document.body.dataset.current !== "label";
  const useRovingTabIndex = useList || useSelected;
  const stateAttribute = useSelected ? "aria-selected" : "aria-pressed";
  const indicatorSelector = useSelected ? '[role="option"]' : "button";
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
  if (useRovingTabIndex) {
    function setTabStop(button) {
      customPagination.querySelector('[tabindex="0"]').tabIndex = -1;
      button.tabIndex = 0;
    }
    customPagination.addEventListener("focusin", (event) => {
      setTabStop(event.target);
      stopAutoplay();
    });
    customPagination.addEventListener("focusout", (event) => {
      if (!customPagination.contains(event.relatedTarget)) {
        setTabStop(customPagination.querySelector(".swiper-pagination-bullet-active"));
      }
    });
    customPagination.addEventListener("keydown", (event) => {
      const item = useSelected ? event.target : event.target.parentElement;
      if (useSelected && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        item.click();
        return;
      }
      let neighbor;
      if (event.key === "ArrowLeft") neighbor = item.previousElementSibling;
      else if (event.key === "ArrowRight") neighbor = item.nextElementSibling;
      else if (useSelected && event.key === "Home") neighbor = customPagination.firstElementChild;
      else if (useSelected && event.key === "End") neighbor = customPagination.lastElementChild;
      else return;
      event.preventDefault();
      (useSelected ? neighbor : neighbor?.firstElementChild)?.focus();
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
        restoreFocus = useRovingTabIndex && el.contains(document.activeElement);
        el.replaceChildren(...Array.from({ length: count }, (_, index) => {
          const indicator = document.createElement(useSelected ? "li" : "button");
          if (useSelected) indicator.setAttribute("role", "option");
          else indicator.type = "button";
          indicator.className = "swiper-pagination-bullet";
          indicator.textContent = index + 1;
          indicator.addEventListener("click", () => swiper.slideTo(index * groupSize));
          if (useList) {
            const item = document.createElement("li");
            item.append(indicator);
            return item;
          }
          return indicator;
        }));
      }
      const indicators = el.querySelectorAll(indicatorSelector);
      const tabStop = el.contains(document.activeElement) ? document.activeElement : indicators[activeGroup];
      indicators.forEach((indicator, index) => {
        const active = index === activeGroup;
        const start = index * groupSize + 1;
        const end = Math.min(swiper.slides.length, start + groupSize - 1);
        const range = start === end ? String(start) : `${start}〜${end}`;
        const suffix = useSelected ? "" : useList && active ? "、表示中" : "を表示";
        const label = `スライド${range}${suffix}`;
        if (indicator.getAttribute("aria-label") !== label) {
          indicator.setAttribute("aria-label", label);
        }
        indicator.classList.toggle("swiper-pagination-bullet-active", active);
        if ((usePressed || useSelected) && indicator.getAttribute(stateAttribute) !== String(active)) {
          indicator.setAttribute(stateAttribute, String(active));
        }
        if (useRovingTabIndex) {
          indicator.tabIndex = indicator === tabStop ? 0 : -1;
        }
      });
      if (restoreFocus) indicators[activeGroup].focus({ preventScroll: true });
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
