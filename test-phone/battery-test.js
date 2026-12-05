export class BatteryTest {
  constructor({ os = "android", onComplete, onBack } = {}) {
    this.os = os; // "android" أو "ios"
    this.onComplete = onComplete;
    this.onBack = onBack;

    this.batteryRef = null;
    this.levelChangeHandler = null;
    this.chargingChangeHandler = null;
  }

  cleanupListeners() {
    if (this.batteryRef) {
      if (this.levelChangeHandler) {
        this.batteryRef.removeEventListener("levelchange", this.levelChangeHandler);
      }
      if (this.chargingChangeHandler) {
        this.batteryRef.removeEventListener("chargingchange", this.chargingChangeHandler);
      }
    }
  }

  getGuideHtml() {
    if (this.os === "ios") {
      return `
        <div class="guide-box">
          <div class="guide-heading">خطوات فحص البطارية في iPhone (iOS)</div>
          <ul class="guide-list">
            <li>ادخل على <strong>الإعدادات (Settings) &larr; البطارية (Battery) &larr; حالة البطارية والشحن (Battery Health &amp; Charging)</strong> وتأكد من نسبة <strong>الحد الأقصى للسعة (Maximum Capacity)</strong>.</li>
            <li>راقب ظهور أي تنبيه بخصوص تدهور البطارية أو الحاجة للصيانة.</li>
            <li>افتح <strong>سجل الاستخدام خلال آخر 24 ساعة و10 أيام</strong> ولاحظ هل النسبة تهبط بسرعة أو يحدث إطفاء مفاجئ تحت الضغط.</li>
            <li>جرّب توصيل وفصل الشاحن وتأكد من استجابة منفذ الشحن واستقراره بدون سخونة زائدة.</li>
          </ul>
        </div>
      `;
    }

    return `
      <div class="guide-box">
        <div class="guide-heading">خطوات فحص البطارية في أندرويد (Android)</div>
        <div class="guide-subblock">
          <strong>أندرويد 16 و15:</strong>
          <ul class="guide-list">
            <li>ادخل على <strong>الإعدادات &larr; البطارية</strong> وافتح قسم <strong>معلومات البطارية / صحة البطارية</strong> (حسب واجهة الهاتف) للتحقق من الحالة وعدد دورات الشحن إن كان متاحًا.</li>
            <li>راجع سجل الاستهلاك للتأكد من عدم وجود استنزاف غير طبيعي أو سخونة ملحوظة.</li>
          </ul>
        </div>
        <div class="guide-subblock">
          <strong>أندرويد 14 والأقل:</strong>
          <ul class="guide-list">
            <li>ادخل على <strong>الإعدادات &larr; البطارية &larr; استخدام البطارية</strong> وراقب سرعة نزول النسبة وتطبيقات الاستهلاك.</li>
            <li>جرّب توصيل وفصل الشاحن وتأكد من أن الجهاز يبدأ الشحن فورًا دون فصل متكرر أو سخونة غير عادية.</li>
          </ul>
        </div>
      </div>
    `;
  }

  render() {
    const wrapper = document.createElement("section");
    wrapper.className = "battery-test";
    wrapper.dataset.screen = "battery-test";

    wrapper.innerHTML = `
      <style>
        .battery-test {
          width: 100%;
          min-height: 100dvh;
          background-color: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px 16px 18px;
          gap: 14px;
        }

        .battery-top {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .battery-title {
          font-size: 21px;
          font-weight: 800;
          color: #18202c;
          text-align: center;
        }

        .battery-subtitle {
          font-size: 13px;
          color: #64748b;
          text-align: center;
        }

        .battery-card {
          background-color: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 16px 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          text-align: center;
        }

        .battery-percent {
          font-size: 32px;
          font-weight: 900;
          color: #0f172a;
          direction: ltr;
        }

        .battery-state {
          font-size: 14px;
          font-weight: 700;
          color: #16a34a;
        }

        .guide-box {
          background-color: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 12px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .guide-heading {
          font-size: 15px;
          font-weight: 800;
          color: #0f172a;
        }

        .guide-subblock {
          display: flex;
          flex-direction: column;
          gap: 6px;
          font-size: 13px;
          color: #1e293b;
        }

        .guide-list {
          margin: 0;
          padding-right: 18px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          font-size: 13px;
          line-height: 1.6;
          color: #334155;
        }

        .battery-footer {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .battery-back-btn {
          width: 100%;
          padding: 12px 14px;
          font-size: 14px;
          font-weight: 700;
          color: #334155;
          background-color: #f1f5f9;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          cursor: pointer;
        }

        .battery-finish-btn {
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

      <div class="battery-top">
        <h2 class="battery-title">اختبار البطارية</h2>
        <p class="battery-subtitle">نفّذ الخطوات التالية مباشرة من إعدادات الهاتف ثم قيّم النتيجة</p>

        <div class="battery-card">
          <div class="battery-percent" id="batteryPercent">--%</div>
          <div class="battery-state" id="batteryState">جاري فحص حالة البطارية...</div>
        </div>

        ${this.getGuideHtml()}
      </div>

      <div class="battery-footer">
        <button type="button" class="battery-back-btn" id="batteryBackBtn">رجوع</button>
        <button type="button" class="battery-finish-btn" id="batteryFinishBtn">
          إنهاء الاختبار والانتقال للتقييم
        </button>
      </div>
    `;

    const percentEl = wrapper.querySelector("#batteryPercent");
    const stateEl = wrapper.querySelector("#batteryState");
    const backBtn = wrapper.querySelector("#batteryBackBtn");
    const finishBtn = wrapper.querySelector("#batteryFinishBtn");

    let latestInfo = {
      supported: false,
      levelPercent: null,
      charging: null
    };

    const renderBatteryInfo = (battery) => {
      const pct = Math.round((battery.level ?? 0) * 100);
      const isCharging = Boolean(battery.charging);

      latestInfo = {
        supported: true,
        levelPercent: pct,
        charging: isCharging
      };

      percentEl.textContent = `${pct}%`;
      stateEl.textContent = isCharging ? "متصل بالشاحن (جاري الشحن)" : "غير متصل بالشاحن";
      stateEl.style.color = isCharging ? "#16a34a" : "#334155";
    };

    const loadBattery = async () => {
      if (typeof navigator.getBattery !== "function") {
        percentEl.textContent = "غير متاح";
        stateEl.textContent = "المتصفح لا يعرض نسبة البطارية مباشرة — اتبع خطوات الهاتف أدناه";
        stateEl.style.color = "#64748b";
        return;
      }

      try {
        const battery = await navigator.getBattery();
        this.batteryRef = battery;
        renderBatteryInfo(battery);

        this.levelChangeHandler = () => renderBatteryInfo(battery);
        this.chargingChangeHandler = () => renderBatteryInfo(battery);

        battery.addEventListener("levelchange", this.levelChangeHandler);
        battery.addEventListener("chargingchange", this.chargingChangeHandler);
      } catch (_) {
        percentEl.textContent = "غير متاح";
        stateEl.textContent = "تعذر قراءة بيانات البطارية من المتصفح";
        stateEl.style.color = "#64748b";
      }
    };

    backBtn.addEventListener("click", () => {
      this.cleanupListeners();
      if (typeof this.onBack === "function") {
        this.onBack();
      }
    });

    finishBtn.addEventListener("click", () => {
      this.cleanupListeners();
      if (typeof this.onComplete === "function") {
        this.onComplete({
          testId: "battery",
          ...latestInfo
        });
      }
    });

    loadBattery();
    return wrapper;
  }
}