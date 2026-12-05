import { createAdSlot } from "./ad-slot.js"; 

export class EvaluationScreen {
  constructor({
    testId = "",
    testTitle = "الاختبار",
    initialRating = null,
    isLastTest = false,
    onSelectRating,
    onNext,
    onBack
  } = {}) {
    this.testId = testId;
    this.testTitle = testTitle;
    this.selectedRating = initialRating;
    this.isLastTest = isLastTest;
    this.onSelectRating = onSelectRating;
    this.onNext = onNext;
    this.onBack = onBack;

    this.ratings = [
      { id: "excellent", label: "ممتاز", scoreText: "100%", value: 100 },
      { id: "very-good", label: "جيد جدًا", scoreText: "+80%", value: 80 },
      { id: "good", label: "جيد", scoreText: "+70%", value: 70 },
      { id: "acceptable", label: "مقبول", scoreText: "+60%", value: 60 },
      { id: "very-bad", label: "سيء جدًا", scoreText: "+40%", value: 40 },
      { id: "unacceptable", label: "غير مقبول", scoreText: "-40%", value: -40, wide: true }
    ];
  }

  render() {
    const wrapper = document.createElement("section");
    wrapper.className = "eval-screen";
    wrapper.dataset.screen = "evaluation";

    const normalRatings = this.ratings.filter((r) => !r.wide);
    const wideRating = this.ratings.find((r) => r.wide);

    const gridButtonsHtml = normalRatings
      .map((item) => {
        const isActive = this.selectedRating?.id === item.id ? "active" : "";
        return `
          <button
            type="button"
            class="rating-btn ${isActive}"
            data-rating-id="${item.id}"
          >
            <span class="rating-label">${item.label}</span>
            <span class="rating-score">${item.scoreText}</span>
          </button>
        `;
      })
      .join("");

    const wideButtonHtml = wideRating
      ? `
        <button
          type="button"
          class="rating-btn rating-wide ${this.selectedRating?.id === wideRating.id ? "active" : ""}"
          data-rating-id="${wideRating.id}"
        >
          <span class="rating-label">${wideRating.label}</span>
          <span class="rating-score">${wideRating.scoreText}</span>
        </button>
      `
      : "";

    wrapper.innerHTML = `
      <style>
        .eval-screen {
          width: 100%;
          min-height: 100dvh;
          background-color: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px 16px 14px;
        }

        .eval-top {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .eval-badge {
          align-self: center;
          background-color: #f1f5f9;
          color: #334155;
          font-size: 13px;
          font-weight: 700;
          padding: 5px 12px;
          border-radius: 999px;
        }

        .eval-title {
          font-size: 20px;
          font-weight: 800;
          color: #18202c;
          text-align: center;
          line-height: 1.4;
        }

        .eval-subtitle {
          font-size: 13px;
          color: #64748b;
          text-align: center;
        }

        .ratings-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          margin-top: 4px;
        }

        .rating-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
          padding: 13px 10px;
          border: 2px solid #cbd5e1;
          border-radius: 12px;
          background-color: #f8fafc;
          color: #1e293b;
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .rating-btn.active {
          border-color: #16a34a;
          background-color: #dcfce7;
          color: #14532d;
        }

        .rating-wide {
          width: 100%;
          margin-top: 10px;
        }

        .rating-label {
          font-size: 15px;
          font-weight: 800;
        }

        .rating-score {
          font-size: 13px;
          font-weight: 700;
          opacity: 0.85;
          direction: ltr;
        }

        .eval-error {
          font-size: 13px;
          color: #dc2626;
          min-height: 18px;
          font-weight: 600;
          text-align: center;
        }

        .eval-actions {
          display: flex;
          gap: 10px;
        }

        .eval-back-btn {
          padding: 14px 16px;
          font-size: 14px;
          font-weight: 700;
          color: #334155;
          background-color: #f1f5f9;
          border: 1px solid #cbd5e1;
          border-radius: 12px;
          cursor: pointer;
        }

        .eval-next-btn {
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

        .eval-ad {
          width: 100%;
          min-height: 54px;
          margin-top: 18px;
          border: 1.5px dashed #cbd5e1;
          border-radius: 10px;
          background-color: #f8fafc;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #64748b;
          font-size: 13px;
          font-weight: 700;
        }
      </style>

      <div class="eval-top">
        <span class="eval-badge">صفحة التقييم</span>
        <h2 class="eval-title">اختبار: ${this.testTitle}</h2>
        <p class="eval-subtitle">اختر نتيجة الاختبار المجرب</p>

        <div class="ratings-grid">
          ${gridButtonsHtml}
        </div>

        ${wideButtonHtml}

        <div class="eval-error" id="evalError"></div>

        <div class="eval-actions">
          <button type="button" class="eval-back-btn" id="evalBackBtn">إعادة الاختبار</button>
          <button type="button" class="eval-next-btn" id="evalNextBtn">
            ${this.isLastTest ? "إنهاء والانتقال للتالي" : "الاختبار التالي"}
          </button>
        </div>
      </div>

      <aside class="eval-ad" aria-label="إعلان صغير">
        <div id="adContainer"></div>
      </aside>
    `;

    const ratingButtons = [...wrapper.querySelectorAll(".rating-btn")];
    const errorEl = wrapper.querySelector("#evalError");
    const backBtn = wrapper.querySelector("#evalBackBtn");
    const nextBtn = wrapper.querySelector("#evalNextBtn");

    ratingButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = this.ratings.find((r) => r.id === btn.dataset.ratingId);
        if (!found) return;

        this.selectedRating = found;
        ratingButtons.forEach((b) => b.classList.toggle("active", b === btn));
        errorEl.textContent = "";

        if (typeof this.onSelectRating === "function") {
          this.onSelectRating(found);
        }
      });
    });

    backBtn.addEventListener("click", () => {
      if (typeof this.onBack === "function") {
        this.onBack();
      }
    });

    nextBtn.addEventListener("click", () => {
      if (!this.selectedRating) {
        errorEl.textContent = "من فضلك اختر تقييم الاختبار أولًا.";
        return;
      }

      if (typeof this.onNext === "function") {
        this.onNext(this.selectedRating);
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