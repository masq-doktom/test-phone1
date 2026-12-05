
import { createAdSlot } from "./ad-slot.js";


export class ManualCheckScreen {
  constructor({ initialChecked = [], onNext, onBack } = {}) {
    this.items = [
      { id: "power", label: "زرار الباور" },
      { id: "fingerprint", label: "البصمة" },
      { id: "charging-port", label: "مدخل الشحن" },
      { id: "wifi", label: "الواي فاي" },
      { id: "bluetooth", label: "البلوتوث" },
      { id: "exterior", label: "الشكل الخارجي" },
      { id: "call", label: "الاتصال" },
      { id: "brightness", label: "الإضاءة" },
      { id: "flash", label: "الفلاش" },
      { id: "headphone-jack", label: "مدخل السماعات" }
    ];
    this.checked = new Set(initialChecked);
    this.onNext = onNext;
    this.onBack = onBack;
  }

  render() {
    const wrapper = document.createElement("section");
    wrapper.className = "manual-screen";
    wrapper.dataset.screen = "manual-check";

    const cardsHtml = this.items
      .map((item) => {
        const isChecked = this.checked.has(item.id) ? "checked" : "";
        return `
          <button
            type="button"
            class="manual-item ${isChecked}"
            data-id="${item.id}"
            aria-pressed="${Boolean(isChecked)}"
          >
            <span class="manual-check-mark">${isChecked ? "✓" : ""}</span>
            <span class="manual-label">${item.label}</span>
          </button>
        `;
      })
      .join("");

    wrapper.innerHTML = `
      <style>
        .manual-screen {
          width: 100%;
          min-height: 100dvh;
          background-color: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px 16px 14px;
          gap: 14px;
        }

        .manual-top {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .manual-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
        }

        .manual-title {
          font-size: 20px;
          font-weight: 800;
          color: #18202c;
        }

        .manual-page {
          font-size: 12px;
          font-weight: 700;
          color: #64748b;
          background-color: #f1f5f9;
          padding: 4px 10px;
          border-radius: 999px;
        }

        .manual-subtitle {
          font-size: 13px;
          color: #64748b;
        }

        .manual-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          margin-top: 4px;
        }

        .manual-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 13px 11px;
          border: 2px solid #cbd5e1;
          border-radius: 12px;
          background-color: #f8fafc;
          color: #1e293b;
          font-size: 14px;
          font-weight: 700;
          text-align: right;
          cursor: pointer;
          transition: all 0.14s ease;
        }

        .manual-item.checked {
          border-color: #16a34a;
          background-color: #dcfce7;
          color: #14532d;
        }

        .manual-check-mark {
          width: 20px;
          height: 20px;
          min-width: 20px;
          border-radius: 6px;
          border: 1.5px solid #94a3b8;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 900;
          background-color: #ffffff;
        }

        .manual-item.checked .manual-check-mark {
          border-color: #16a34a;
          background-color: #16a34a;
          color: #ffffff;
        }

        .manual-actions {
          display: flex;
          gap: 10px;
          margin-top: 6px;
        }

        .manual-back-btn {
          padding: 14px 16px;
          font-size: 14px;
          font-weight: 700;
          color: #334155;
          background-color: #f1f5f9;
          border: 1px solid #cbd5e1;
          border-radius: 12px;
          cursor: pointer;
        }

        .manual-next-btn {
          flex: 1;
          padding: 15px 16px;
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
          background-color: #16a34a;
          border: none;
          border-radius: 12px;
          cursor: pointer;
        }

        .manual-ad {
          width: 100%;
          min-height: 60px;
          margin-top: 12px;
          border: 1.5px dashed #cbd5e1;
          border-radius: 10px;
          background-color: #f8fafc;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #64748b;
          font-size: 14px;
          font-weight: 700;
        }
      </style>

      <div class="manual-top">
        <div class="manual-header-row">
          <h2 class="manual-title">فحص يدوي</h2>
          <span class="manual-page">13</span>
        </div>
        <p class="manual-subtitle">افحص العناصر التالية يدويًا وحدد ما تم التحقق منه</p>

        <div class="manual-grid" id="manualGrid">
          ${cardsHtml}
        </div>

        <div class="manual-actions">
          <button type="button" class="manual-back-btn" id="manualBackBtn">رجوع</button>
          <button type="button" class="manual-next-btn" id="manualNextBtn">التالي</button>
        </div>
      </div>

      <aside class="manual-ad" aria-label="إعلان">
        <div id="adContainer"></div>
      </aside>
    `;

    const itemButtons = [...wrapper.querySelectorAll(".manual-item")];
    const backBtn = wrapper.querySelector("#manualBackBtn");
    const nextBtn = wrapper.querySelector("#manualNextBtn");

    itemButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const markEl = btn.querySelector(".manual-check-mark");

        if (this.checked.has(id)) {
          this.checked.delete(id);
          btn.classList.remove("checked");
          btn.setAttribute("aria-pressed", "false");
          markEl.textContent = "";
        } else {
          this.checked.add(id);
          btn.classList.add("checked");
          btn.setAttribute("aria-pressed", "true");
          markEl.textContent = "✓";
        }
      });
    });

    backBtn.addEventListener("click", () => {
      if (typeof this.onBack === "function") {
        this.onBack();
      }
    });

    nextBtn.addEventListener("click", () => {
      if (typeof this.onNext === "function") {
        this.onNext([...this.checked]);
      }
    });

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
    return wrapper;
}
  }
}