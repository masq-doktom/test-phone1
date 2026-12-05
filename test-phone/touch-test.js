export class TouchTest {
  constructor({ onComplete, onBack } = {}) {
    this.cols = 6;
    this.rows = 9;
    this.touched = new Set();
    this.isPointerDown = false;
    this.onComplete = onComplete;
    this.onBack = onBack;
  }

  render() {
    const totalCells = this.cols * this.rows;
    const wrapper = document.createElement("section");
    wrapper.className = "touch-test";
    wrapper.dataset.screen = "touch-test";

    const cellsHtml = Array.from({ length: totalCells }, (_, index) => {
      return `<div class="touch-cell" data-index="${index}"></div>`;
    }).join("");

    wrapper.innerHTML = `
      <style>
        .touch-test {
          width: 100%;
          min-height: 100dvh;
          background-color: #0f172a;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 12px;
          gap: 10px;
          user-select: none;
          -webkit-user-select: none;
          touch-action: none;
        }

        .touch-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          color: #e2e8f0;
          padding: 4px 2px;
        }

        .touch-title {
          font-size: 15px;
          font-weight: 700;
        }

        .touch-progress {
          font-size: 13px;
          font-weight: 700;
          color: #4ade80;
        }

        .touch-grid {
          flex: 1;
          display: grid;
          grid-template-columns: repeat(${this.cols}, 1fr);
          grid-template-rows: repeat(${this.rows}, 1fr);
          gap: 4px;
          min-height: 68dvh;
        }

        .touch-cell {
          background-color: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 6px;
          transition: background-color 0.08s ease, transform 0.08s ease;
        }

        .touch-cell.active {
          background-color: #16a34a;
          border-color: #4ade80;
        }

        .touch-footer {
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .touch-back-btn {
          padding: 12px 14px;
          font-size: 14px;
          font-weight: 700;
          background-color: rgba(255, 255, 255, 0.14);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.25);
          border-radius: 10px;
          cursor: pointer;
        }

        .touch-finish-btn {
          flex: 1;
          padding: 13px 16px;
          font-size: 15px;
          font-weight: 700;
          background-color: #16a34a;
          color: #ffffff;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          display: none;
        }

        .touch-finish-btn.visible {
          display: block;
        }
      </style>

      <div class="touch-header">
        <span class="touch-title">اختبار اللمس</span>
        <span class="touch-progress" id="touchProgress">0 / ${totalCells}</span>
      </div>

      <div class="touch-grid" id="touchGrid">
        ${cellsHtml}
      </div>

      <div class="touch-footer">
        <button type="button" class="touch-back-btn" id="touchBackBtn">رجوع</button>
        <button type="button" class="touch-finish-btn" id="touchFinishBtn">
          إنهاء الاختبار والانتقال للتقييم
        </button>
      </div>
    `;

    const gridEl = wrapper.querySelector("#touchGrid");
    const cells = [...wrapper.querySelectorAll(".touch-cell")];
    const progressEl = wrapper.querySelector("#touchProgress");
    const backBtn = wrapper.querySelector("#touchBackBtn");
    const finishBtn = wrapper.querySelector("#touchFinishBtn");

    const updateProgress = () => {
      progressEl.textContent = `${this.touched.size} / ${totalCells}`;
      if (this.touched.size === totalCells) {
        finishBtn.classList.add("visible");
      }
    };

    const activateCellAtPoint = (clientX, clientY) => {
      const target = document.elementFromPoint(clientX, clientY);
      const cell = target?.closest(".touch-cell");
      if (!cell || !gridEl.contains(cell)) return;

      const idx = Number(cell.dataset.index);
      if (!this.touched.has(idx)) {
        this.touched.add(idx);
        cell.classList.add("active");
        updateProgress();
      }
    };

    gridEl.addEventListener("pointerdown", (e) => {
      this.isPointerDown = true;
      activateCellAtPoint(e.clientX, e.clientY);
    });

    gridEl.addEventListener("pointermove", (e) => {
      if (!this.isPointerDown) return;
      activateCellAtPoint(e.clientX, e.clientY);
    });

    const stopPointer = () => {
      this.isPointerDown = false;
    };

    window.addEventListener("pointerup", stopPointer);
    window.addEventListener("pointercancel", stopPointer);

    backBtn.addEventListener("click", () => {
      window.removeEventListener("pointerup", stopPointer);
      window.removeEventListener("pointercancel", stopPointer);
      if (typeof this.onBack === "function") {
        this.onBack();
      }
    });

    finishBtn.addEventListener("click", () => {
      window.removeEventListener("pointerup", stopPointer);
      window.removeEventListener("pointercancel", stopPointer);
      if (typeof this.onComplete === "function") {
        this.onComplete({
          testId: "touch",
          touchedCount: this.touched.size,
          totalCells
        });
      }
    });

    return wrapper;
  }
}