export class ReportScreen {
  constructor({
    os = "",
    selectedTests = [],
    evaluations = {},
    testLabels = {},
    manualChecked = [],
    deviceInfo = {},
    notes = "",
    onRestart,
    onBackToTests
  } = {}) {
    this.os = os;
    this.selectedTests = selectedTests;
    this.evaluations = evaluations;
    this.testLabels = testLabels;
    this.manualChecked = manualChecked;
    this.deviceInfo = deviceInfo;
    this.notes = notes;
    this.onRestart = onRestart;
    this.onBackToTests = onBackToTests;

    this.manualLabels = {
      power: "زرار الباور",
      fingerprint: "البصمة",
      "charging-port": "مدخل الشحن",
      wifi: "الواي فاي",
      bluetooth: "البلوتوث",
      exterior: "الشكل الخارجي",
      call: "الاتصال",
      brightness: "الإضاءة",
      flash: "الفلاش",
      "headphone-jack": "مدخل السماعات"
    };
  }

  calculateSummary() {
    const ratedList = this.selectedTests
      .map((id) => ({
        id,
        title: this.testLabels[id] || id,
        rating: this.evaluations[id] || null
      }))
      .filter((entry) => entry.rating !== null);

    if (ratedList.length === 0) {
      return {
        ratedList,
        averageScore: null,
        verdict: "لا توجد تقييمات مسجلة"
      };
    }

    const sum = ratedList.reduce((acc, item) => acc + Number(item.rating.value || 0), 0);
    const avg = Math.round(sum / ratedList.length);

    let verdict = "يحتاج مراجعة دقيقة";
    if (avg >= 90) verdict = "حالة ممتازة جدًا";
    else if (avg >= 75) verdict = "حالة جيدة جدًا";
    else if (avg >= 60) verdict = "حالة جيدة / مقبولة";
    else if (avg >= 40) verdict = "حالة ضعيفة — انتبه للعيوب";
    else verdict = "حالة غير مرضية — يُنصح بالحذر";

    return {
      ratedList,
      averageScore: avg,
      verdict
    };
  }

  render() {
    const summary = this.calculateSummary();
    const wrapper = document.createElement("section");
    wrapper.className = "report-screen";
    wrapper.dataset.screen = "report";

    const osText =
      this.os === "android"
        ? "أندرويد (Android)"
        : this.os === "ios"
        ? "آيفون (iOS)"
        : "غير محدد";

    const testsRowsHtml =
      summary.ratedList.length > 0
        ? summary.ratedList
            .map(
              (item) => `
                <div class="rep-row">
                  <span class="rep-row-name">${this.escapeHtml(item.title)}</span>
                  <span class="rep-row-badge">${this.escapeHtml(item.rating.label)} (${this.escapeHtml(item.rating.scoreText)})</span>
                </div>
              `
            )
            .join("")
        : `<div class="rep-empty">لم يتم تقييم اختبارات بعد</div>`;

    const manualHtml =
      this.manualChecked.length > 0
        ? `<div class="rep-chips">
            ${this.manualChecked
              .map((id) => `<span class="rep-chip">${this.escapeHtml(this.manualLabels[id] || id)}</span>`)
              .join("")}
           </div>`
        : `<div class="rep-empty">لم يتم تحديد عناصر فحص يدوي</div>`;

    const infoEntries = [
      ["الاسم / الموديل", this.deviceInfo.model],
      ["الرام", this.deviceInfo.ram],
      ["السعة / التخزين", this.deviceInfo.storage],
      ["المعالج", this.deviceInfo.processor],
      ["رقم IMEI", this.deviceInfo.imei]
    ].filter(([, val]) => val && String(val).trim() !== "");

    const deviceInfoHtml =
      infoEntries.length > 0
        ? infoEntries
            .map(
              ([k, v]) => `
                <div class="rep-row">
                  <span class="rep-row-name">${this.escapeHtml(k)}</span>
                  <span class="rep-row-val" dir="auto">${this.escapeHtml(v)}</span>
                </div>
              `
            )
            .join("")
        : `<div class="rep-empty">لم يتم إدخال بيانات جهاز إضافية</div>`;

    const notesHtml = this.notes
      ? `<p class="rep-notes-text">${this.escapeHtml(this.notes)}</p>`
      : `<div class="rep-empty">لا توجد ملاحظات مسجلة</div>`;

    wrapper.innerHTML = `
      <style>
        .report-screen {
          width: 100%;
          min-height: 100dvh;
          background-color: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px 16px 18px;
          gap: 16px;
        }

        .rep-top {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .rep-title {
          font-size: 22px;
          font-weight: 900;
          color: #0f172a;
          text-align: center;
        }

        .rep-summary-card {
          background-color: #f0fdf4;
          border: 1.5px solid #86efac;
          border-radius: 14px;
          padding: 16px;
          text-align: center;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .rep-score {
          font-size: 32px;
          font-weight: 900;
          color: #15803d;
          direction: ltr;
        }

        .rep-verdict {
          font-size: 15px;
          font-weight: 800;
          color: #14532d;
        }

        .rep-os {
          font-size: 12.5px;
          color: #334155;
          font-weight: 700;
        }

        .rep-section {
          border: 1px solid #e2e8f0;
          background-color: #f8fafc;
          border-radius: 12px;
          padding: 13px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .rep-sec-title {
          font-size: 14px;
          font-weight: 800;
          color: #0f172a;
        }

        .rep-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          padding: 6px 0;
          border-bottom: 1px dashed #e2e8f0;
          font-size: 13px;
        }

        .rep-row:last-child {
          border-bottom: none;
        }

        .rep-row-name {
          font-weight: 700;
          color: #334155;
        }

        .rep-row-badge {
          font-weight: 800;
          color: #0f172a;
          background-color: #ffffff;
          border: 1px solid #cbd5e1;
          padding: 3px 8px;
          border-radius: 8px;
          font-size: 12px;
        }

        .rep-row-val {
          font-weight: 700;
          color: #0f172a;
        }

        .rep-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .rep-chip {
          background-color: #dcfce7;
          color: #14532d;
          border: 1px solid #86efac;
          font-size: 12px;
          font-weight: 700;
          padding: 5px 10px;
          border-radius: 999px;
        }

        .rep-notes-text {
          margin: 0;
          font-size: 13px;
          line-height: 1.65;
          color: #1e293b;
          white-space: pre-wrap;
        }

        .rep-empty {
          font-size: 12.5px;
          color: #64748b;
        }

        .rep-footer {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .rep-tests-btn {
          width: 100%;
          padding: 13px 14px;
          font-size: 14px;
          font-weight: 700;
          color: #334155;
          background-color: #f1f5f9;
          border: 1px solid #cbd5e1;
          border-radius: 12px;
          cursor: pointer;
        }

        .rep-restart-btn {
          width: 100%;
          padding: 15px 16px;
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
          background-color: #16a34a;
          border: none;
          border-radius: 12px;
          cursor: pointer;
        }
      </style>

      <div class="rep-top">
        <h2 class="rep-title">التقرير النهائي</h2>

        <div class="rep-summary-card">
          <div class="rep-score">${summary.averageScore !== null ? `${summary.averageScore}%` : "--"}</div>
          <div class="rep-verdict">${this.escapeHtml(summary.verdict)}</div>
          <div class="rep-os">النظام: ${this.escapeHtml(osText)}</div>
        </div>

        <div class="rep-section">
          <div class="rep-sec-title">نتائج الاختبارات والتقييمات</div>
          ${testsRowsHtml}
        </div>

        <div class="rep-section">
          <div class="rep-sec-title">عناصر الفحص اليدوي المحددة</div>
          ${manualHtml}
        </div>

        <div class="rep-section">
          <div class="rep-sec-title">معلومات الجهاز</div>
          ${deviceInfoHtml}
        </div>

        <div class="rep-section">
          <div class="rep-sec-title">الملاحظات</div>
          ${notesHtml}
        </div>
      </div>

      <div class="rep-footer">
        <button type="button" class="rep-tests-btn" id="repTestsBtn">تعديل الاختبارات</button>
        <button type="button" class="rep-restart-btn" id="repRestartBtn">بدء فحص جديد</button>
      </div>
    `;

    wrapper.querySelector("#repTestsBtn").addEventListener("click", () => {
      if (typeof this.onBackToTests === "function") {
        this.onBackToTests();
      }
    });

    wrapper.querySelector("#repRestartBtn").addEventListener("click", () => {
      if (typeof this.onRestart === "function") {
        this.onRestart();
      }
    });
 

    return wrapper;
  }

  escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
}