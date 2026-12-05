export class SensorsTest {
  constructor({ onComplete, onBack } = {}) {
    this.onComplete = onComplete;
    this.onBack = onBack;

    this.motionHandler = null;
    this.orientationHandler = null;
    this.sensorActive = false;
    this.movedEnough = false;
  }

  stopListeners() {
    if (this.motionHandler) {
      window.removeEventListener("devicemotion", this.motionHandler);
      this.motionHandler = null;
    }
    if (this.orientationHandler) {
      window.removeEventListener("deviceorientation", this.orientationHandler);
      this.orientationHandler = null;
    }
  }

  render() {
    const wrapper = document.createElement("section");
    wrapper.className = "sensors-test";
    wrapper.dataset.screen = "sensors-test";

    wrapper.innerHTML = `
      <style>
        .sensors-test {
          width: 100%;
          min-height: 100dvh;
          background-color: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px 16px 18px;
          gap: 14px;
        }

        .sensors-top {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .sensors-title {
          font-size: 21px;
          font-weight: 800;
          color: #18202c;
          text-align: center;
        }

        .sensors-subtitle {
          font-size: 13px;
          color: #64748b;
          text-align: center;
        }

        .bubble-box {
          position: relative;
          width: 100%;
          height: 170px;
          border-radius: 14px;
          background-color: #f8fafc;
          border: 1.5px solid #cbd5e1;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .bubble-dot {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background-color: #16a34a;
          border: 3px solid #ffffff;
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
          transform: translate(0px, 0px);
          transition: transform 0.06s linear;
        }

        .axes-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
        }

        .axis-card {
          background-color: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 10px 8px;
          text-align: center;
        }

        .axis-label {
          font-size: 12px;
          color: #64748b;
          font-weight: 700;
        }

        .axis-val {
          font-size: 15px;
          color: #0f172a;
          font-weight: 800;
          margin-top: 4px;
          direction: ltr;
        }

        .sensors-status {
          font-size: 13px;
          color: #475569;
          text-align: center;
          min-height: 18px;
          font-weight: 600;
        }

        .sensors-perm-btn {
          width: 100%;
          padding: 12px 14px;
          border-radius: 10px;
          border: none;
          background-color: #2563eb;
          color: #ffffff;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
        }

        .sensors-footer {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .sensors-back-btn {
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

        .sensors-finish-btn {
          width: 100%;
          padding: 15px 16px;
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
          background-color: #16a34a;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          display: none;
        }

        .sensors-finish-btn.visible {
          display: block;
        }
      </style>

      <div class="sensors-top">
        <h2 class="sensors-title">اختبار المستشعر والميل</h2>
        <p class="sensors-subtitle">حرّك أو أمِل الهاتف ولاحظ استجابة المؤشر والأرقام</p>

        <div class="bubble-box" id="bubbleBox">
          <div class="bubble-dot" id="bubbleDot"></div>
        </div>

        <div class="axes-grid">
          <div class="axis-card">
            <div class="axis-label">محور X</div>
            <div class="axis-val" id="valX">0.0</div>
          </div>
          <div class="axis-card">
            <div class="axis-label">محور Y</div>
            <div class="axis-val" id="valY">0.0</div>
          </div>
          <div class="axis-card">
            <div class="axis-label">محور Z</div>
            <div class="axis-val" id="valZ">0.0</div>
          </div>
        </div>

        <button type="button" class="sensors-perm-btn" id="permBtn" style="display:none;">
          تفعيل حساس الحركة والميل
        </button>

        <div class="sensors-status" id="sensorsStatus">جاري قراءة الحساس...</div>
      </div>

      <div class="sensors-footer">
        <button type="button" class="sensors-back-btn" id="sensorsBackBtn">رجوع</button>
        <button type="button" class="sensors-finish-btn" id="sensorsFinishBtn">
          إنهاء الاختبار والانتقال للتقييم
        </button>
      </div>
    `;

    const bubbleDot = wrapper.querySelector("#bubbleDot");
    const valX = wrapper.querySelector("#valX");
    const valY = wrapper.querySelector("#valY");
    const valZ = wrapper.querySelector("#valZ");
    const permBtn = wrapper.querySelector("#permBtn");
    const statusEl = wrapper.querySelector("#sensorsStatus");
    const backBtn = wrapper.querySelector("#sensorsBackBtn");
    const finishBtn = wrapper.querySelector("#sensorsFinishBtn");

    const markReady = (msg) => {
      if (msg) statusEl.textContent = msg;
      finishBtn.classList.add("visible");
    };

    const attachListeners = () => {
      this.stopListeners();

      this.orientationHandler = (e) => {
        const gamma = typeof e.gamma === "number" ? e.gamma : 0; // ميل يمين/يسار
        const beta = typeof e.beta === "number" ? e.beta : 0;   // ميل أمام/خلف

        const moveX = Math.max(-55, Math.min(55, gamma * 1.4));
        const moveY = Math.max(-45, Math.min(45, (beta - 45) * 1.1));
        bubbleDot.style.transform = `translate(${moveX.toFixed(1)}px, ${moveY.toFixed(1)}px)`;

        if (Math.abs(gamma) > 8 || Math.abs(beta - 45) > 8) {
          this.movedEnough = true;
          markReady("الحساس يستجيب للحركة بشكل طبيعي");
        }
      };

      this.motionHandler = (e) => {
        const acc = e.accelerationIncludingGravity || e.acceleration;
        if (!acc) return;

        const x = typeof acc.x === "number" ? acc.x : 0;
        const y = typeof acc.y === "number" ? acc.y : 0;
        const z = typeof acc.z === "number" ? acc.z : 0;

        valX.textContent = x.toFixed(1);
        valY.textContent = y.toFixed(1);
        valZ.textContent = z.toFixed(1);

        if (!this.sensorActive) {
          this.sensorActive = true;
          statusEl.textContent = "تم التقاط قراءة الحساس — أمِل الجهاز لتجربة الاستجابة";
          finishBtn.classList.add("visible");
        }

        if (Math.abs(x) > 2.5 || Math.abs(y) > 2.5) {
          this.movedEnough = true;
          markReady("تم رصد حركة واضحة على الحساس");
        }
      };

      window.addEventListener("deviceorientation", this.orientationHandler);
      window.addEventListener("devicemotion", this.motionHandler);

      // لو المتصفح أو الجهاز لم يرسل قراءة خلال ثانيتين نسمح بالانتقال للتقييم برضه
      setTimeout(() => {
        if (!this.sensorActive) {
          statusEl.textContent = "لم يتم رصد بيانات مستشعر (قد يكون غير مدعوم في المتصفح الحالي)";
          finishBtn.classList.add("visible");
        }
      }, 2000);
    };

    const initSensors = () => {
      const needsPermission =
        typeof DeviceMotionEvent !== "undefined" &&
        typeof DeviceMotionEvent.requestPermission === "function";

      if (needsPermission) {
        permBtn.style.display = "block";
        statusEl.textContent = "اضغط على زر التفعيل للسماح بقراءة حساس الحركة";
        finishBtn.classList.add("visible");
      } else {
        attachListeners();
      }
    };

    permBtn.addEventListener("click", async () => {
      try {
        const motionPerm = await DeviceMotionEvent.requestPermission();
        let orientPerm = "granted";
        if (
          typeof DeviceOrientationEvent !== "undefined" &&
          typeof DeviceOrientationEvent.requestPermission === "function"
        ) {
          orientPerm = await DeviceOrientationEvent.requestPermission();
        }

        if (motionPerm === "granted" || orientPerm === "granted") {
          permBtn.style.display = "none";
          attachListeners();
        } else {
          statusEl.textContent = "لم يتم منح إذن حساس الحركة";
          finishBtn.classList.add("visible");
        }
      } catch (_) {
        statusEl.textContent = "تعذر تفعيل حساس الحركة في هذا المتصفح";
        finishBtn.classList.add("visible");
      }
    });

    backBtn.addEventListener("click", () => {
      this.stopListeners();
      if (typeof this.onBack === "function") {
        this.onBack();
      }
    });

    finishBtn.addEventListener("click", () => {
      this.stopListeners();
      if (typeof this.onComplete === "function") {
        this.onComplete({
          testId: "sensors",
          sensorActive: this.sensorActive,
          movedEnough: this.movedEnough
        });
      }
    });

    initSensors();
    return wrapper;
  }
}