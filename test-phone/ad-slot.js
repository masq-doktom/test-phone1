export class AdSlot {
  constructor({
    slotId = "default-slot",
    label = "مساحة إعلانية",
    compact = false,
    adHtml = "",
    enabled = true
  } = {}) {
    this.slotId = slotId;
    this.label = label;
    this.compact = compact;
    this.adHtml = adHtml;
    this.enabled = enabled;
  }

  render() {
    const wrapper = document.createElement("aside");
    wrapper.className = `ad-slot ${this.compact ? "ad-slot--compact" : ""}`;
    wrapper.dataset.slotId = this.slotId;
    wrapper.setAttribute("aria-label", this.label);

    if (!this.enabled) {
      wrapper.style.display = "none";
      return wrapper;
    }

    wrapper.innerHTML = `
      <style>
        .ad-slot {
          width: 100%;
          min-height: 60px;
          border: 1.5px dashed #cbd5e1;
          border-radius: 10px;
          background-color: #f8fafc;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #64748b;
          font-size: 13px;
          font-weight: 700;
          padding: 6px;
          overflow: hidden;
        }

        .ad-slot--compact {
          min-height: 50px;
          font-size: 12px;
        }

        .ad-slot-content {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      </style>
      <div class="ad-slot-content"></div>
    `;

    const contentEl = wrapper.querySelector(".ad-slot-content");

    if (this.adHtml && this.adHtml.trim() !== "") {
      contentEl.innerHTML = this.adHtml;

      // لو في وسوم <script> داخل كود الإعلان نعيد تشغيلها بشكل سليم
      const scripts = [...contentEl.querySelectorAll("script")];
      scripts.forEach((oldScript) => {
        const newScript = document.createElement("script");
        [...oldScript.attributes].forEach((attr) => {
          newScript.setAttribute(attr.name, attr.value);
        });
        newScript.textContent = oldScript.textContent;
        oldScript.replaceWith(newScript);
      });
    } else {
      contentEl.textContent = this.label;
    }

    return wrapper;
  }
}

export function createAdSlot(options = {}) {
  return new AdSlot(options).render();
}