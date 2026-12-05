import { createAdSlot } from "./ad-slot.js"; 

export class NotesScreen {
  constructor({ initialNotes = "", onNext, onBack } = {}) {
    this.notes = initialNotes;
    this.onNext = onNext;
    this.onBack = onBack;
  }

  render() {
    const wrapper = document.createElement("section");
    wrapper.className = "notes-screen";
    wrapper.dataset.screen = "notes";

    wrapper.innerHTML = `
      <style>
        .notes-screen {
          width: 100%;
          min-height: 100dvh;
          background-color: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px 16px 14px;
          gap: 14px;
        }

        .notes-top {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .notes-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
        }

        .notes-title {
          font-size: 20px;
          font-weight: 800;
          color: #18202c;
        }

        .notes-page {
          font-size: 12px;
          font-weight: 700;
          color: #64748b;
          background-color: #f1f5f9;
          padding: 4px 10px;
          border-radius: 999px;
        }

        .notes-subtitle {
          font-size: 13px;
          color: #64748b;
        }

        .notes-textarea {
          width: 100%;
          min-height: 190px;
          padding: 14px;
          border: 1.5px solid #cbd5e1;
          border-radius: 12px;
          font-size: 14px;
          line-height: 1.7;
          color: #0f172a;
          background-color: #f8fafc;
          resize: vertical;
          outline: none;
        }

        .notes-textarea:focus {
          border-color: #16a34a;
          background-color: #ffffff;
        }

        .notes-actions {
          display: flex;
          gap: 10px;
          margin-top: 4px;
        }

        .notes-back-btn {
          padding: 14px 16px;
          font-size: 14px;
          font-weight: 700;
          color: #334155;
          background-color: #f1f5f9;
          border: 1px solid #cbd5e1;
          border-radius: 12px;
          cursor: pointer;
        }

        .notes-next-btn {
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

        .notes-ad {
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

      <div class="notes-top">
        <div class="notes-header">
          <h2 class="notes-title">الملاحظات</h2>
          <span class="notes-page">15</span>
        </div>
        <p class="notes-subtitle">اختياري — اكتب أي ملاحظات لاحظتها أثناء فحص الجهاز</p>

        <textarea
          id="notesTextarea"
          class="notes-textarea"
          placeholder="اكتب ملاحظاتك هنا (مثال: خدش خفيف على الفريم، البطارية ممتازة، الشحن سريع...)"
        >${this.escapeHtml(this.notes)}</textarea>

        <div class="notes-actions">
          <button type="button" class="notes-back-btn" id="notesBackBtn">رجوع</button>
          <button type="button" class="notes-next-btn" id="notesNextBtn">التقرير النهائي</button>
        </div>
      </div>

      <aside class="notes-ad" aria-label="إعلان">
         <div id="adContainer"></div>
      </aside>
    `;

    const textarea = wrapper.querySelector("#notesTextarea");
    const backBtn = wrapper.querySelector("#notesBackBtn");
    const nextBtn = wrapper.querySelector("#notesNextBtn");

    backBtn.addEventListener("click", () => {
      if (typeof this.onBack === "function") {
        this.onBack(textarea.value.trim());
      }
    });

    nextBtn.addEventListener("click", () => {
      if (typeof this.onNext === "function") {
        this.onNext(textarea.value.trim());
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

  escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
}