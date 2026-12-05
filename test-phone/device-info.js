import { createAdSlot } from "./ad-slot.js"; 


export class DeviceInfoScreen {
  constructor({ os = "android", initialInfo = {}, onNext, onBack } = {}) {
    this.os = os;
    this.info = {
      model: initialInfo.model || "",
      ram: initialInfo.ram || "",
      storage: initialInfo.storage || "",
      processor: initialInfo.processor || "",
      imei: initialInfo.imei || ""
    };
    this.onNext = onNext;
    this.onBack = onBack;
  }

  render() {
    const wrapper = document.createElement("section");
    wrapper.className = "device-info-screen";
    wrapper.dataset.screen = "device-info";

    const osTip =
      this.os === "ios"
        ? "في iPhone: ادخل على الإعدادات &larr; عام &larr; حول (Settings &larr; General &larr; About)، واطلب كود *#06#* من لوحة الاتصال لإظهار IMEI."
        : "في أندرويد: ادخل على الإعدادات &larr; حول الهاتف، واطلب كود *#06#* من لوحة الاتصال لإظهار IMEI.";

    wrapper.innerHTML = `
      <style>
        .device-info-screen {
          width: 100%;
          min-height: 100dvh;
          background-color: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px 16px 14px;
          gap: 14px;
        }

        .di-top {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .di-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
        }

        .di-title {
          font-size: 20px;
          font-weight: 800;
          color: #18202c;
        }

        .di-page {
          font-size: 12px;
          font-weight: 700;
          color: #64748b;
          background-color: #f1f5f9;
          padding: 4px 10px;
          border-radius: 999px;
        }

        .di-subtitle {
          font-size: 13px;
          color: #64748b;
        }

        .di-tip {
          background-color: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          padding: 11px 12px;
          font-size: 12.5px;
          line-height: 1.6;
          color: #334155;
        }

        .di-fields {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .di-field {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .di-label {
          font-size: 13px;
          font-weight: 700;
          color: #1e293b;
        }

        .di-input {
          width: 100%;
          padding: 11px 12px;
          border: 1.5px solid #cbd5e1;
          border-radius: 10px;
          font-size: 14px;
          color: #0f172a;
          background-color: #ffffff;
          outline: none;
        }

        .di-input:focus {
          border-color: #16a34a;
        }

        .di-actions {
          display: flex;
          gap: 10px;
          margin-top: 4px;
        }

        .di-back-btn {
          padding: 14px 16px;
          font-size: 14px;
          font-weight: 700;
          color: #334155;
          background-color: #f1f5f9;
          border: 1px solid #cbd5e1;
          border-radius: 12px;
          cursor: pointer;
        }

        .di-next-btn {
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

        .di-ad {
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

      <div class="di-top">
        <div class="di-header">
          <h2 class="di-title">معلومات الجهاز</h2>
          <span class="di-page">14</span>
        </div>
        <p class="di-subtitle">اختياري — اكتب البيانات التي تود إضافتها في التقرير النهائي</p>

        <div class="di-tip">${osTip}</div>

        <div class="di-fields">
          <div class="di-field">
            <label class="di-label" for="diModel">الاسم / الموديل</label>
            <input id="diModel" class="di-input" type="text" placeholder="مثال: Galaxy A55 أو iPhone 13" value="${this.escapeAttr(this.info.model)}" />
          </div>

          <div class="di-field">
            <label class="di-label" for="diRam">الرام (RAM)</label>
            <input id="diRam" class="di-input" type="text" placeholder="مثال: 8 GB" value="${this.escapeAttr(this.info.ram)}" />
          </div>

          <div class="di-field">
            <label class="di-label" for="diStorage">السعة / التخزين</label>
            <input id="diStorage" class="di-input" type="text" placeholder="مثال: 256 GB" value="${this.escapeAttr(this.info.storage)}" />
          </div>

          <div class="di-field">
            <label class="di-label" for="diProcessor">المعالج</label>
            <input id="diProcessor" class="di-input" type="text" placeholder="مثال: Exynos 1480 أو A15 Bionic" value="${this.escapeAttr(this.info.processor)}" />
          </div>

          <div class="di-field">
            <label class="di-label" for="diImei">رقم IMEI (اختياري)</label>
            <input id="diImei" class="di-input" type="text" inputmode="numeric" placeholder="اكتب رقم IMEI من *#06#*" value="${this.escapeAttr(this.info.imei)}" />
          </div>
        </div>

        <div class="di-actions">
          <button type="button" class="di-back-btn" id="diBackBtn">رجوع</button>
          <button type="button" class="di-next-btn" id="diNextBtn">التالي</button>
        </div>
      </div>

      <aside class="di-ad" aria-label="إعلان">
        <div id="adContainer"></div>
      </aside>
    `;

    const modelInput = wrapper.querySelector("#diModel");
    const ramInput = wrapper.querySelector("#diRam");
    const storageInput = wrapper.querySelector("#diStorage");
    const processorInput = wrapper.querySelector("#diProcessor");
    const imeiInput = wrapper.querySelector("#diImei");
    const backBtn = wrapper.querySelector("#diBackBtn");
    const nextBtn = wrapper.querySelector("#diNextBtn");

    const collectData = () => ({
      model: modelInput.value.trim(),
      ram: ramInput.value.trim(),
      storage: storageInput.value.trim(),
      processor: processorInput.value.trim(),
      imei: imeiInput.value.trim()
    });

    backBtn.addEventListener("click", () => {
      if (typeof this.onBack === "function") {
        this.onBack(collectData());
      }
    });

    nextBtn.addEventListener("click", () => {
      if (typeof this.onNext === "function") {
        this.onNext(collectData());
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

  escapeAttr(val) {
    return String(val || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
}