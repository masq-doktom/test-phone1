export class ScreenTest {
  constructor({ onComplete, onBack } = {}) {
    this.colors = [
      "#ff0000", // أحمر
      "#00c853", // أخضر
      "#0044ff", // أزرق
      "#ffffff", // أبيض
      "#000000", // أسود
      "#ffd600", // أصفر
      "#00e5ff", // سماوي
      "#aa00ff", // بنفسجي
      "#ff6d00", // برتقالي
      "#9e9e9e"  // رمادي
    ];
    this.currentIndex = 0;
    this.visitedColors = new Set([0]);
    this.onComplete = onComplete;
    this.onBack = onBack;
  }

  render() {
    const wrapper = document.createElement("section");
    wrapper.className = "screen-test";
    wrapper.dataset.screen = "screen-test";

    wrapper.innerHTML = `
      <style>
        .screen-test {
          width: 100%;
          min-height: 100dvh;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 18px 16px 20px;
          cursor: pointer;
          user-select: none;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 0.12s ease;
        }

        .screen-test-controls {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .st-finish-btn {
          width: 100%;
          padding: 15px 16px;
          font-size: 16px;
          font-weight: 700;
          background-color: #16a34a;
          color: #ffffff;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          display: none;
        }

        .st-finish-btn.visible {
          display: block;
        }

        .st-back-btn {
          align-self: flex-start;
          padding: 9px 14px;
          font-size: 13px;
          font-weight: 700;
          background-color: rgba(255, 255, 255, 0.85);
          color: #18202c;
          border: none;
          border-radius: 10px;
          cursor: pointer;
        }
      </style>

      <div class="screen-test-controls">
        <button type="button" class="st-back-btn" id="backBtn">رجوع</button>
        <button type="button" class="st-finish-btn" id="finishScreenTestBtn">
          إنهاء الاختبار والانتقال للتقييم
        </button>
      </div>
    `;

    const backBtn = wrapper.querySelector("#backBtn");
    const finishBtn = wrapper.querySelector("#finishScreenTestBtn");

    const checkAllVisited = () => {
      if (this.visitedColors.size === this.colors.length) {
        finishBtn.classList.add("visible");
      }
    };

    const applyColor = () => {
      wrapper.style.backgroundColor = this.colors[this.currentIndex];
      this.visitedColors.add(this.currentIndex);
      checkAllVisited();
    };

    // التنقل للون التالي باللمس على الشاشة
    wrapper.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      this.currentIndex = (this.currentIndex + 1) % this.colors.length;
      applyColor();
    });

    backBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (typeof this.onBack === "function") {
        this.onBack();
      }
    });

    finishBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (typeof this.onComplete === "function") {
        this.onComplete({ testId: "screen", completed: true });
      }
    });

    applyColor();
    return wrapper;
  }
}