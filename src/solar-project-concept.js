class SolarProjectConcept extends HTMLElement {
  connectedCallback() {
    if (this.firstElementChild) return;

    this.innerHTML = `
      <section class="site-concept" id="project-concept" aria-labelledby="site-concept-title">
        <div class="wrap">
          <div class="section-head">
            <div class="eyebrow">Project concept</div>
            <h2 id="site-concept-title">How solar could fit your property</h2>
            <p>A roof can generate power. A parking canopy can generate power and shade vehicles. Select either area to see how we would design it for the property.</p>
          </div>
          <figure class="site-concept-figure">
            <div class="site-concept-image">
              <img data-image="before" width="1672" height="941" loading="lazy" decoding="async"
                alt="Concept rendering of a commercial building with a flat roof and open parking">
              <img class="site-concept-roof-overlay" id="site-concept-roof-overlay" width="1672" height="941"
                loading="lazy" decoding="async" alt="" hidden>
              <span class="site-concept-zone site-concept-roof-zone" aria-hidden="true"></span>
              <button class="site-concept-marker site-concept-roof-marker" type="button" aria-pressed="false"
                aria-label="Rooftop solar" aria-controls="site-concept-roof-overlay site-concept-detail">
                <b aria-hidden="true">+</b><span>Show rooftop solar</span>
              </button>
              <img class="site-concept-parking-overlay" id="site-concept-parking-overlay" width="1672" height="941"
                loading="lazy" decoding="async" alt="" hidden>
              <span class="site-concept-zone site-concept-parking-zone" aria-hidden="true"></span>
              <button class="site-concept-marker site-concept-parking-marker" type="button" aria-pressed="false"
                aria-label="Solar parking canopies" aria-controls="site-concept-parking-overlay site-concept-parking-detail">
                <b aria-hidden="true">+</b><span>Show solar canopies</span>
              </button>
            </div>
            <figcaption>Illustrative concept for a proposed installation.</figcaption>
          </figure>
          <div class="site-concept-detail" id="site-concept-detail" hidden>
            <div>
              <h3>Rooftop solar</h3>
              <p>Our designers assess the roof structure, shading, and maintenance access. They recommend where to place the panels and design the mounting structure around the roof layout, load limits, and your property’s electricity needs.</p>
            </div>
            <a class="btn" href="#contact">Discuss your site</a>
          </div>
          <div class="site-concept-detail" id="site-concept-parking-detail" hidden>
            <div>
              <h3>Solar parking canopies</h3>
              <p>Solar canopies generate electricity and shade parked cars. Our designers plan the supporting structure and foundations around parking spaces, vehicle clearance, and site access.</p>
            </div>
            <a class="btn" href="#contact">Discuss your site</a>
          </div>
        </div>
      </section>
    `;

    this.querySelector('[data-image="before"]').src = this.getAttribute("before-src");
    const areas = [
      { key: "roof", detailId: "site-concept-detail", label: "rooftop solar" },
      { key: "parking", detailId: "site-concept-parking-detail", label: "solar canopies" },
    ];

    for (const { key, detailId, label } of areas) {
      const overlay = this.querySelector(`.site-concept-${key}-overlay`);
      const button = this.querySelector(`.site-concept-${key}-marker`);
      const detail = this.querySelector("#" + detailId);
      overlay.src = this.getAttribute("image-src");

      this.querySelector(`.site-concept-${key}-zone`).addEventListener("click", () => button.click());
      button.addEventListener("click", () => {
        const show = overlay.hidden;
        overlay.hidden = !show;
        detail.hidden = !show;
        button.setAttribute("aria-pressed", String(show));
        button.querySelector("b").textContent = show ? "−" : "+";
        button.querySelector("span").textContent = (show ? "Hide " : "Show ") + label;
      });
    }
  }
}

if (!customElements.get("solar-project-concept")) {
  customElements.define("solar-project-concept", SolarProjectConcept);
}
