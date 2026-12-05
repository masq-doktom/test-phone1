export class CameraTest {
  constructor({
    facingMode = "environment", // "user" للأمامية أو "environment" للخلفية
    testId = "back-camera",
    title = "اختبار الكاميرا الخلفية",
    onComplete,
    onBack
  } = {}) {
    this.facingMode = facingMode;
    this.testId = testId;
    this.title = title;
    this.onComplete = onComplete;
    this.onBack = onBack;

    this.stream = null;
    this.cameraReady = false;
    this.isFrozen = false;
  }

  stopStream() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
  }

  render() {
    const wrapper = document.createElement("section");
    wrapper.className = "camera-test";
    wrapper.dataset.screen = "camera-test";

    wrapper.innerHTML = `
      <style>
        .camera-test {
          width: 100%;
          min-height: 100dvh;
          background-color: #0b1120;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 16px;
          gap: 12px;
        }

        .cam-header {
          display: flex;
          flex-direction: column;
          gap: 4px;
          text-align: center;
        }

        .cam-title {
          font-size: 20px;
          font-weight: 800;
        }

        .cam-hint {
          font-size: 13px;
          color: #cbd5e1;
        }

        .cam-viewport {
          position: relative;
          width: 100%;
          flex: 1;
          min-height: 54dvh;
          background-color: #020617;
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 14px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cam-video {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .cam-video.mirrored {
          transform: scaleX(-1);
        }

        .cam-canvas {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: none;
        }

        .cam-canvas.visible {
          display: block;
        }

        .cam-canvas.mirrored {
          transform: scaleX(-1);
        }

        .cam-status {
          font-size: 13px;
          color: #94a3b8;
          text-align: center;
          min-height: 18px;
          font-weight: 600;
        }

        .cam-actions-row {
          display: flex;
          gap: 10px;
        }

        .cam-btn {
          padding: 13px 14px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          border: none;
        }

        .cam-snap-btn {
          flex: 1;
          background-color: #2563eb;
          color: #ffffff;
        }

        .cam-back-btn {
          background-color: rgba(255, 255, 255, 0.14);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.25);
        }

        .cam-finish-btn {
          width: 100%;
          padding: 15px 16px;
          font-size: 16px;
          font-weight: 700;
          background-color: #16a34a;
          color: #ffffff;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          display: none;
        }

        .cam-finish-btn.visible {
          display: block;
        }
      </style>

      <div class="cam-header">
        <h2 class="cam-title">${this.title}</h2>
        <p class="cam-hint">لاحظ وضوح التركيز (Focus) وعدم وجود بقع أو اهتزاز</p>
      </div>

      <div class="cam-viewport">
        <video
          id="camVideo"
          class="cam-video ${this.facingMode === "user" ? "mirrored" : ""}"
          autoplay
          playsinline
          muted
        ></video>
        <canvas
          id="camCanvas"
          class="cam-canvas ${this.facingMode === "user" ? "mirrored" : ""}"
        ></canvas>
      </div>

      <div class="cam-status" id="camStatus">جاري تشغيل الكاميرا...</div>

      <div class="cam-actions-row">
        <button type="button" class="cam-btn cam-back-btn" id="camBackBtn">رجوع</button>
        <button type="button" class="cam-btn cam-snap-btn" id="camSnapBtn">
          تثبيت لقطة للفحص
        </button>
      </div>

      <button type="button" class="cam-btn cam-finish-btn" id="camFinishBtn">
        إنهاء الاختبار والانتقال للتقييم
      </button>
    `;

    const videoEl = wrapper.querySelector("#camVideo");
    const canvasEl = wrapper.querySelector("#camCanvas");
    const statusEl = wrapper.querySelector("#camStatus");
    const snapBtn = wrapper.querySelector("#camSnapBtn");
    const backBtn = wrapper.querySelector("#camBackBtn");
    const finishBtn = wrapper.querySelector("#camFinishBtn");

    const startCamera = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        statusEl.textContent = "المتصفح لا يدعم الوصول للكاميرا";
        this.cameraReady = true;
        finishBtn.classList.add("visible");
        return;
      }

      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: this.facingMode } },
          audio: false
        });
        videoEl.srcObject = this.stream;
        await videoEl.play();

        this.cameraReady = true;
        statusEl.textContent = "الكاميرا تعمل — تفقد الصورة والعدسة";
        finishBtn.classList.add("visible");
      } catch (_) {
        statusEl.textContent = "تعذر فتح الكاميرا أو لم يتم منح الإذن";
        this.cameraReady = true;
        finishBtn.classList.add("visible");
      }
    };

    snapBtn.addEventListener("click", () => {
      if (!this.stream || !videoEl.videoWidth || !videoEl.videoHeight) return;

      if (!this.isFrozen) {
        canvasEl.width = videoEl.videoWidth;
        canvasEl.height = videoEl.videoHeight;
        const ctx = canvasEl.getContext("2d");
        ctx.drawImage(videoEl, 0, 0, canvasEl.width, canvasEl.height);

        videoEl.style.display = "none";
        canvasEl.classList.add("visible");
        this.isFrozen = true;
        snapBtn.textContent = "العودة للبث المباشر";
        statusEl.textContent = "تم تثبيت اللقطة لفحص التفاصيل";
      } else {
        canvasEl.classList.remove("visible");
        videoEl.style.display = "block";
        this.isFrozen = false;
        snapBtn.textContent = "تثبيت لقطة للفحص";
        statusEl.textContent = "البث المباشر يعمل";
      }
    });

    backBtn.addEventListener("click", () => {
      this.stopStream();
      if (typeof this.onBack === "function") {
        this.onBack();
      }
    });

    finishBtn.addEventListener("click", () => {
      this.stopStream();
      if (typeof this.onComplete === "function") {
        this.onComplete({
          testId: this.testId,
          cameraReady: this.cameraReady
        });
      }
    });

    startCamera();
    return wrapper;
  }
}