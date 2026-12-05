import { createAdSlot } from "./ad-slot.js"; 


export class OsSelectScreen {
  constructor({ initialOS = "", onNext, onBack } = {}) {
    this.os = initialOS; // "android" أو "ios"
    this.onNext = onNext;
    this.onBack = onBack;
  }

  render() {
    const wrapper = document.createElement("section");
    wrapper.className = "os-screen";
    wrapper.dataset.screen = "os-select";

    wrapper.innerHTML = `
      <style>
        .os-screen {
          width: 100%;
          min-height: 100dvh;
          background-color: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px 16px 14px;
        }

        .os-top {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-top: 12px;
        }

        .os-title {
          font-size: 21px;
          color: #18202c;
          text-align: center;
        }

        .os-subtitle {
          font-size: 13px;
          color: #64748b;
          text-align: center;
        }

        .os-cards {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 8px;
        }

        .os-btn {
          width: 100%;
          padding: 18px 14px;
          border: 2px solid #cbd5e1;
          border-radius: 12px;
          background-color: #f8fafc;
          color: #1e293b;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .os-btn.active {
          border-color: #16a34a;
          background-color: #dcfce7;
          color: #14532d;
        }

        .os-error {
          font-size: 13px;
          color: #dc2626;
          min-height: 18px;
          font-weight: 600;
          text-align: center;
        }

        .os-actions {
          display: flex;
          gap: 10px;
          margin-top: 8px;
        }

        .os-back-btn {
          padding: 14px 16px;
          font-size: 15px;
          font-weight: 700;
          color: #334155;
          background-color: #f1f5f9;
          border: 1px solid #cbd5e1;
          border-radius: 12px;
          cursor: pointer;
        }

        .os-next-btn {
          flex: 1;
          padding: 14px 16px;
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
          background-color: #16a34a;
          border: none;
          border-radius: 12px;
          cursor: pointer;
        }

        .os-ad {
          width: 100%;
          min-height: 64px;
          margin-top: 20px;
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

      <div class="os-top">
        <h2 class="os-title">اختر نوع النظام</h2>
        <p class="os-subtitle">حدد نظام الهاتف للمتابعة</p>

        <div class="os-cards">
          <button
            type="button"
            class="os-btn ${this.os === "android" ? "active" : ""}"
            data-os="android"
          >
            أندرويد (Android)
          </button>
          <button
            type="button"
            class="os-btn ${this.os === "ios" ? "active" : ""}"
            data-os="ios"
          >
            آيفون (iOS)
          </button>
        </div>

        <div class="os-error" id="osError"></div>

        <div class="os-actions">
          <button type="button" class="os-back-btn" id="osBackBtn">رجوع</button>
          <button type="button" class="os-next-btn" id="osNextBtn">التالي</button>
        </div>
      </div>

      <aside class="os-ad" aria-label="مساحة إعلانية">
           <div id="adContainer"></div>
      </aside>
    `;

    const osButtons = [...wrapper.querySelectorAll(".os-btn")];
    const errorEl = wrapper.querySelector("#osError");
    const nextBtn = wrapper.querySelector("#osNextBtn");
    const backBtn = wrapper.querySelector("#osBackBtn");

    osButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        this.os = btn.dataset.os;
        osButtons.forEach((b) => b.classList.toggle("active", b === btn));
        errorEl.textContent = "";
      });
    });

    backBtn.addEventListener("click", () => {
      if (typeof this.onBack === "function") {
        this.onBack();
      }
    });

    nextBtn.addEventListener("click", () => {
      if (!this.os) {
        errorEl.textContent = "من فضلك اختر أندرويد أو آيفون أولًا.";
        return;
      }
      if (typeof this.onNext === "function") {
        this.onNext(this.os);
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
}
         


    return wrapper;
  }
}