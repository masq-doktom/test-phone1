import { createAdSlot } from "./ad-slot.js"; 

export class SelectTestsScreen {
  constructor({ initialSelected = [], onConfirm } = {}) {
    this.tests = [
      { id: "screen", label: "الشاشة والألوان" },
      { id: "touch", label: "اللمس" },
      { id: "sound", label: "الصوت والميكروفون" },
      { id: "front-camera", label: "الكاميرا الأمامية" },
      { id: "back-camera", label: "الكاميرا الخلفية" },
      { id: "sensors", label: "المستشعر والميل" },
      { id: "battery", label: "البطارية" }
    ];

    this.selected = new Set(
      initialSelected.length > 0
        ? initialSelected
        : this.tests.map((t) => t.id)
    );
    this.onConfirm = onConfirm;
  }

  render() {
    const wrapper = document.createElement("section");
    wrapper.className = "select-screen";
    wrapper.dataset.screen = "select-tests";

    const itemsHtml = this.tests
      .map((test) => {
        const checked = this.selected.has(test.id) ? "checked" : "";
        return `
          <label class="test-row">
            <input type="checkbox" class="test-checkbox" value="${test.id}" ${checked} />
            <span class="test-label">${test.label}</span>
          </label>
        `;
      })
      .join("");

    wrapper.innerHTML = `
      <style>
        .select-screen {
          width: 100%;
          min-height: 100dvh;
          background-color: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px 16px 14px;
        }

        .select-top {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .select-title {
          font-size: 21px;
          color: #18202c;
          text-align: center;
        }

        .select-hint {
          font-size: 13px;
          color: #64748b;
          text-align: center;
        }

        .select-actions-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 4px;
        }

        .toggle-all-btn {
          background-color: #f1f5f9;
          color: #1e293b;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          padding: 7px 12px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .selected-count {
          font-size: 13px;
          font-weight: 700;
          color: #16a34a;
        }

        .tests-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 6px;
        }

        .test-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          background-color: #f8fafc;
          cursor: pointer;
          user-select: none;
        }

        .test-checkbox {
          width: 18px;
          height: 18px;
          accent-color: #16a34a;
          cursor: pointer;
        }

        .test-label {
          font-size: 15px;
          font-weight: 600;
          color: #1e293b;
        }

        .confirm-btn {
          width: 100%;
          margin-top: 14px;
          padding: 14px 16px;
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
          background-color: #16a34a;
          border: none;
          border-radius: 12px;
          cursor: pointer;
        }

        .confirm-btn:disabled {
          background-color: #94a3b8;
          cursor: not-allowed;
        }

        .select-ad {
          width: 100%;
          min-height: 64px;
          margin-top: 18px;
          border: 1.5px dashed #cbd5e1;
          border-radius: 10px;
          background-color: #f8fafc;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #64748b;
          font-size: 14px;
          font-weight: 600;
        }
      </style>

      <div class="select-top">
        <h2 class="select-title">تحديد الاختبارات</h2>
        <p class="select-hint">اختر الاختبارات التي تريد تنفيذها الآن</p>

        <div class="select-actions-bar">
          <button type="button" class="toggle-all-btn" id="toggleAllBtn">
            إلغاء تحديد الكل
          </button>
          <span class="selected-count" id="selectedCount"></span>
        </div>

        <div class="tests-list" id="testsList">
          ${itemsHtml}
        </div>

        <button type="button" class="confirm-btn" id="confirmSelectBtn">
          ابدأ الفحص
        </button>
      </div>

      <aside class="select-ad" aria-label="مساحة إعلانية">
         <div id="adContainer"></div>
      </aside>
    `;

    const checkboxes = [...wrapper.querySelectorAll(".test-checkbox")];
    const toggleAllBtn = wrapper.querySelector("#toggleAllBtn");
    const countEl = wrapper.querySelector("#selectedCount");
    const confirmBtn = wrapper.querySelector("#confirmSelectBtn");

    const syncUI = () => {
      const activeIds = checkboxes.filter((cb) => cb.checked).map((cb) => cb.value);
      countEl.textContent = `المحدد: ${activeIds.length} من ${this.tests.length}`;
      confirmBtn.disabled = activeIds.length === 0;
      toggleAllBtn.textContent =
        activeIds.length === this.tests.length ? "إلغاء تحديد الكل" : "تحديد الكل";
    };

    checkboxes.forEach((cb) => {
      cb.addEventListener("change", syncUI);
    });

    toggleAllBtn.addEventListener("click", () => {
      const allChecked = checkboxes.every((cb) => cb.checked);
      checkboxes.forEach((cb) => {
        cb.checked = !allChecked;
      });
      syncUI();
    });

    confirmBtn.addEventListener("click", () => {
      const chosenIds = checkboxes.filter((cb) => cb.checked).map((cb) => cb.value);
      if (chosenIds.length === 0) return;

      if (typeof this.onConfirm === "function") {
        this.onConfirm(chosenIds);
      }
      wrapper.dispatchEvent(
        new CustomEvent("tests:selected", {
          bubbles: true,
          detail: { selectedTests: chosenIds }
        })
      );
    });

    syncUI();

    const adContainer = wrapper.querySelector("#adContainer");
if (adContainer) {
  adContainer.replaceWith(
    createAdSlot({
      slotId: "evaluation-bottom",
      label: "إعلان صغير",
      compact: true
      // adHtml: `<!-- كود الوحدة الإعلانية هنا -->`
    })
  );
}
         
    return wrapper;
  }
}