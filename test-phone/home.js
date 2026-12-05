import { createAdSlot } from "./ad-slot.js"; 


export class HomeScreen {
  constructor({ onStart } = {}) {
    this.onStart = onStart;
    this.userItems = [
      "فحص مباشر من المتصفح بدون تثبيت أي تطبيقات",
      "اختبار الشاشة، اللمس، الصوت، الكاميرا، الحساسات، والبطارية",
      "إضافة ملاحظاتك وبيانات الجهاز (اختياري) قبل التقرير",
      "عرض وتحميل تقرير نهائي منظم في نهاية الفحص"
    ];
  }

  render() {
    const wrapper = document.createElement("section");
    wrapper.className = "home-screen";
    wrapper.dataset.screen = "home";

    const itemsHtml = this.userItems
      .map((item) => `<li class="home-item">${item}</li>`)
      .join("");

    wrapper.innerHTML = `
      <style>
        .home-screen {
          width: 100%;
          min-height: 100dvh;
          background-color: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px 16px 14px;
        }

        .home-content {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-top: 12px;
        }

        .home-badge {
          align-self: center;
          background-color: #e8f0fe;
          color: #1a56db;
          font-size: 13px;
          font-weight: 700;
          padding: 6px 12px;
          border-radius: 999px;
        }

        .home-title {
          text-align: center;
          font-size: 23px;
          line-height: 1.4;
          color: #18202c;
        }

        .home-subtitle {
          text-align: center;
          font-size: 14px;
          line-height: 1.65;
          color: #4b5563;
        }

        .home-list-box {
          background-color: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 14px;
        }

        .home-list-title {
          font-size: 14px;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 10px;
        }

        .home-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 0;
          margin: 0;
        }

        .home-item {
          font-size: 14px;
          line-height: 1.5;
          color: #334155;
          position: relative;
          padding-right: 18px;
        }

        .home-item::before {
          content: "•";
          position: absolute;
          right: 4px;
          color: #16a34a;
          font-weight: 700;
        }

        .home-btn {
          width: 100%;
          margin-top: 6px;
          padding: 15px 18px;
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
          background-color: #16a34a;
          border: none;
          border-radius: 12px;
          cursor: pointer;
        }

        .home-btn:hover {
          background-color: #15803d;
        }

        .home-ad {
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

      <div class="home-content">
        <span class="home-badge">فحص سريع عبر المتصفح</span>
        <h1 class="home-title">افحص حالة جهازك خطوة بخطوة</h1>
        <p class="home-subtitle">
          دليل سريع يوضح لك ما ستجربه قبل البدء في فحص الجهاز وتجهيز التقرير النهائي.
        </p>

        <div class="home-list-box">
          <div class="home-list-title">بنود الفحص للمستخدم:</div>
          <ul class="home-list">
            ${itemsHtml}
          </ul>
        </div>

        <button type="button" class="home-btn" id="homeStartBtn">
          ابدأ الفحص / تحديد الاختبارات
        </button>
      </div>

      <aside class="home-ad" aria-label="مساحة إعلانية">
           <div id="adContainer"></div>
      </aside>
    `;

    const startBtn = wrapper.querySelector("#homeStartBtn");
    startBtn.addEventListener("click", () => {
      if (typeof this.onStart === "function") {
        this.onStart();
      }
      wrapper.dispatchEvent(
        new CustomEvent("home:start", { bubbles: true })
      );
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