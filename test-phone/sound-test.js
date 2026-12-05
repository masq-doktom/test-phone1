export class SoundTest {
  constructor({ onComplete, onBack } = {}) {
    this.onComplete = onComplete;
    this.onBack = onBack;

    this.audioCtx = null;
    this.oscillator = null;
    this.isPlayingTone = false;

    this.mediaRecorder = null;
    this.recordedChunks = [];
    this.recordedUrl = null;
    this.isRecording = false;

    this.speakerTested = false;
    this.micTested = false;
  }

  stopTone() {
    if (this.oscillator) {
      try {
        this.oscillator.stop();
        this.oscillator.disconnect();
      } catch (_) {}
      this.oscillator = null;
    }
    this.isPlayingTone = false;
  }

  cleanupMedia() {
    this.stopTone();
    if (this.mediaRecorder && this.mediaRecorder.state !== "inactive") {
      try {
        this.mediaRecorder.stop();
      } catch (_) {}
    }
    if (this.mediaRecorder?.stream) {
      this.mediaRecorder.stream.getTracks().forEach((track) => track.stop());
    }
    if (this.recordedUrl) {
      URL.revokeObjectURL(this.recordedUrl);
      this.recordedUrl = null;
    }
  }

  render() {
    const wrapper = document.createElement("section");
    wrapper.className = "sound-test";
    wrapper.dataset.screen = "sound-test";

    wrapper.innerHTML = `
      <style>
        .sound-test {
          width: 100%;
          min-height: 100dvh;
          background-color: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px 16px 18px;
          gap: 16px;
        }

        .sound-top {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .sound-title {
          font-size: 21px;
          font-weight: 800;
          color: #18202c;
          text-align: center;
        }

        .sound-subtitle {
          font-size: 13px;
          color: #64748b;
          text-align: center;
        }

        .sound-card {
          border: 1px solid #e2e8f0;
          background-color: #f8fafc;
          border-radius: 12px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .sound-card-title {
          font-size: 15px;
          font-weight: 800;
          color: #1e293b;
        }

        .sound-status {
          font-size: 13px;
          color: #475569;
          min-height: 18px;
          font-weight: 600;
        }

        .sound-btn {
          width: 100%;
          padding: 12px 14px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          border: none;
        }

        .tone-btn {
          background-color: #0f172a;
          color: #ffffff;
        }

        .record-btn {
          background-color: #2563eb;
          color: #ffffff;
        }

        .record-btn:disabled {
          background-color: #94a3b8;
          cursor: not-allowed;
        }

        .playback-audio {
          width: 100%;
          display: none;
        }

        .playback-audio.visible {
          display: block;
        }

        .sound-footer {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .sound-back-btn {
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

        .sound-finish-btn {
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

        .sound-finish-btn.visible {
          display: block;
        }
      </style>

      <div class="sound-top">
        <h2 class="sound-title">اختبار الصوت والميكروفون</h2>
        <p class="sound-subtitle">جرّب السماعة أولًا ثم سجّل صوتك وتأكد من وضوحه</p>

        <div class="sound-card">
          <div class="sound-card-title">1. السماعة</div>
          <button type="button" class="sound-btn tone-btn" id="toggleToneBtn">
            تشغيل نغمة الاختبار
          </button>
          <div class="sound-status" id="toneStatus">لم يتم تشغيل النغمة بعد</div>
        </div>

        <div class="sound-card">
          <div class="sound-card-title">2. الميكروفون</div>
          <button type="button" class="sound-btn record-btn" id="recordMicBtn">
            تسجيل صوت (3 ثواني)
          </button>
          <div class="sound-status" id="micStatus">اضغط للتسجيل وتحدث بوضوح</div>
          <audio controls class="playback-audio" id="playbackAudio"></audio>
        </div>
      </div>

      <div class="sound-footer">
        <button type="button" class="sound-back-btn" id="soundBackBtn">رجوع</button>
        <button type="button" class="sound-finish-btn" id="soundFinishBtn">
          إنهاء الاختبار والانتقال للتقييم
        </button>
      </div>
    `;

    const toggleToneBtn = wrapper.querySelector("#toggleToneBtn");
    const toneStatus = wrapper.querySelector("#toneStatus");
    const recordMicBtn = wrapper.querySelector("#recordMicBtn");
    const micStatus = wrapper.querySelector("#micStatus");
    const playbackAudio = wrapper.querySelector("#playbackAudio");
    const backBtn = wrapper.querySelector("#soundBackBtn");
    const finishBtn = wrapper.querySelector("#soundFinishBtn");

    const checkFinishVisibility = () => {
      if (this.speakerTested && this.micTested) {
        finishBtn.classList.add("visible");
      }
    };

    toggleToneBtn.addEventListener("click", async () => {
      if (!this.isPlayingTone) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) {
          toneStatus.textContent = "المتصفح لا يدعم توليد الصوت المباشر";
          this.speakerTested = true;
          checkFinishVisibility();
          return;
        }

        if (!this.audioCtx) {
          this.audioCtx = new AudioContextClass();
        }
        if (this.audioCtx.state === "suspended") {
          await this.audioCtx.resume();
        }

        this.oscillator = this.audioCtx.createOscillator();
        this.oscillator.type = "sine";
        this.oscillator.frequency.setValueAtTime(520, this.audioCtx.currentTime);
        this.oscillator.connect(this.audioCtx.destination);
        this.oscillator.start();

        this.isPlayingTone = true;
        this.speakerTested = true;
        toggleToneBtn.textContent = "إيقاف نغمة الاختبار";
        toneStatus.textContent = "النغمة تعمل الآن — استمع لوضوح السماعة";
        checkFinishVisibility();
      } else {
        this.stopTone();
        toggleToneBtn.textContent = "تشغيل نغمة الاختبار";
        toneStatus.textContent = "تم إيقاف النغمة";
      }
    });

    recordMicBtn.addEventListener("click", async () => {
      if (this.isRecording) return;
      this.stopTone();
      toggleToneBtn.textContent = "تشغيل نغمة الاختبار";

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        micStatus.textContent = "المتصفح لا يدعم تسجيل الميكروفون";
        this.micTested = true;
        checkFinishVisibility();
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        this.recordedChunks = [];
        this.mediaRecorder = new MediaRecorder(stream);

        this.mediaRecorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            this.recordedChunks.push(event.data);
          }
        };

        this.mediaRecorder.onstop = () => {
          const blob = new Blob(this.recordedChunks, { type: "audio/webm" });
          if (this.recordedUrl) {
            URL.revokeObjectURL(this.recordedUrl);
          }
          this.recordedUrl = URL.createObjectURL(blob);
          playbackAudio.src = this.recordedUrl;
          playbackAudio.classList.add("visible");

          stream.getTracks().forEach((track) => track.stop());
          this.isRecording = false;
          this.micTested = true;
          recordMicBtn.disabled = false;
          recordMicBtn.textContent = "إعادة التسجيل (3 ثواني)";
          micStatus.textContent = "تم التسجيل — شغّل المقطع لسماع صوتك";
          checkFinishVisibility();
        };

        this.isRecording = true;
        recordMicBtn.disabled = true;
        recordMicBtn.textContent = "جاري التسجيل...";
        micStatus.textContent = "تحدث الآن لمدة 3 ثواني...";

        this.mediaRecorder.start();
        setTimeout(() => {
          if (this.mediaRecorder && this.mediaRecorder.state === "recording") {
            this.mediaRecorder.stop();
          }
        }, 3000);
      } catch (_) {
        micStatus.textContent = "تعذر الوصول للميكروفون أو تم رفض الإذن";
        this.micTested = true;
        checkFinishVisibility();
      }
    });

    backBtn.addEventListener("click", () => {
      this.cleanupMedia();
      if (typeof this.onBack === "function") {
        this.onBack();
      }
    });

    finishBtn.addEventListener("click", () => {
      this.cleanupMedia();
      if (typeof this.onComplete === "function") {
        this.onComplete({
          testId: "sound",
          speakerTested: this.speakerTested,
          micTested: this.micTested
        });
      }
    });

    return wrapper;
  }
}