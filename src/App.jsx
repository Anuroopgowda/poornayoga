import React, { useEffect, useRef, useState } from "react";
import { bindEnquiryValidation, countries, defaultCountry } from "./enquiry-validation.js";
import { bindCountryPicker } from "./country-picker.js";
import "./enquiry-form.css";
import "./solar-photos.css";
import "./solar-project-concept.css";
import "./solar-project-concept.js";

const services = [
  ["☀", "Residential Solar Installation", "Rooftop solar solutions for Bengaluru homes, planned around usable roof area, shading, and household electricity use."],
  ["▦", "Commercial Solar Installation", "Solar panel installation planning for Bengaluru offices, warehouses, factories, hotels, and other business properties."],
  ["⚡", "Rooftop Solar Design", "We assess your property and compare rooftop layouts to plan solar around available space and electricity needs."],
  ["▤", "Solar System Upgrades", "Discuss system expansion, inverter replacement and improvements to an existing solar setup."],
  ["▣", "Battery Storage", "Explore energy storage options to support backup needs and better energy management."],
  ["♧", "Solar Energy Consulting", "Discuss solar site assessment, system sizing, expected generation, and the installation process for your property."],
];

const steps = [
  ["01 / DISCOVER", "Understand your needs", "We discuss your electricity usage, goals, budget and site details."],
  ["02 / ASSESS", "Review the site", "Our designers assess roof structure, shading, site access, and electricity demand to find suitable locations for solar."],
  ["03 / PLAN", "Compare design options", "Review the recommended layout, supporting structures, pricing, and expected generation. See how each option affects usable space and day-to-day operations."],
  ["04 / DELIVER", "Install & commission", "Work is coordinated with appropriately qualified and authorised professionals."],
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [estimate, setEstimate] = useState({ property: "Home", bill: "₹3,000–₹5,000", roof: "Own roof" });
  const [showRecommendation, setShowRecommendation] = useState(false);
  const billBands = {
    "Below ₹1,500": [500, 1500],
    "₹1,500–₹3,000": [1500, 3000],
    "₹3,000–₹5,000": [3000, 5000],
    "₹5,000–₹8,000": [5000, 8000],
    "₹8,000–₹12,000": [8000, 12000],
    "Above ₹12,000": [12000, 20000],
  };
  const [billLow, billHigh] = billBands[estimate.bill];
  const averageBill = (billLow + billHigh) / 2;
  const recommendedKw = Math.max(1, Math.round((averageBill * 0.75 / 8 / 120) * 2) / 2);
  const monthlyGeneration = recommendedKw * 120;
  const money = value => `₹${Math.round(value).toLocaleString("en-IN")}`;
  const [status, setStatus] = useState("Your enquiry will be sent securely to our team.");
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef(null);
  const validationRef = useRef(null);

  useEffect(() => {
    const form = formRef.current;
    const disconnectPicker = bindCountryPicker(form);
    const validation = bindEnquiryValidation(form);
    validationRef.current = validation;
    return () => {
      validation.disconnect();
      disconnectPicker();
    };
  }, []);

  async function submitEnquiry(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = validationRef.current.read();
    if (!data) {
      setStatus("Check the highlighted fields and try again.");
      return;
    }
    setSubmitting(true);
    setStatus("Sending your enquiry…");
    try {
      const response = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const contentType = response.headers.get("content-type") || "";
      const result = contentType.includes("application/json")
        ? await response.json()
        : { error: "The enquiry service is unavailable. Start the app with its API server and try again." };
      if (!response.ok) throw new Error(result.error || "Unable to send your enquiry.");
      setStatus("Thank you. Your enquiry has been sent.");
      form.reset();
    } catch (error) {
      setStatus(error.message || "Unable to send your enquiry. Please call us directly.");
    } finally {
      setSubmitting(false);
    }
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <>
      <header>
        <div className="wrap nav">
          <a className="brand" href="#home" aria-label="Poornayoga Energy home">
            <img className="brand-logo" src="/logo.jpg" alt="Poornayoga Energy — Powering a Brighter Tomorrow" />
          </a>
          <nav id="navlinks" className={`links${menuOpen ? " show" : ""}`}>
            <a href="#project-concept" onClick={closeMenu}>Project Concept</a>
            <a href="#estimate" onClick={closeMenu}>Solar Recommendation</a>
            <a href="#services" onClick={closeMenu}>Services</a>
            <a href="#process" onClick={closeMenu}>Our Process</a>
            <a href="#about" onClick={closeMenu}>About</a>
            <a href="#contact" onClick={closeMenu}>Contact</a>
          </nav>
          <button className="menu" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="wrap hero-grid">
            <div>
              <div className="eyebrow">Residential · Commercial · Bengaluru</div>
              <h1>Residential &amp; Commercial Solar in <span>Bengaluru.</span></h1>
              <p>Poornayoga Energy Solutions helps Bengaluru homes and businesses explore solar panel installation. We assess your roof, site, and electricity use, then plan rooftop solar options for your property.</p>
              <div className="hero-actions">
                <a className="btn" href="#contact">Request a Free Consultation</a>
                <a className="btn outline" href="#project-concept">Explore a Project Concept</a>
              </div>
            </div>
            <figure className="solar-photo solar-photo--hero">
              <img src="/founder-solar-rooftop.webp" alt="Solar panels installed across a rooftop, with trees in the background" width="960" height="1280" decoding="async" fetchPriority="high" />
            </figure>
          </div>
        </section>

        <div className="trust"><div className="wrap trust-grid">
          <div><strong>Residential Rooftop Solar</strong><span>Planned for homes and household electricity use</span></div>
          <div><strong>Commercial Solar</strong><span>For Bengaluru businesses and industrial properties</span></div>
          <div><strong>End-to-End Support</strong><span>From consultation to commissioning</span></div>
        </div></div>

        <solar-project-concept image-src="/commercial-solar-site-concept.jpg" before-src="/commercial-solar-site-before.jpg" />

        <section className="recommendation" id="estimate"><div className="wrap recommendation-shell">
          <div className="section-head"><div className="eyebrow">A simple place to start</div><h2>Get a solar recommendation</h2><p>Share a few details for an initial direction. A site assessment is needed to confirm system size, savings, and suitability.</p></div>
          <div className="recommendation-fields">
            <label>Property type<select value={estimate.property} onChange={event => setEstimate({ ...estimate, property: event.target.value })}><option>Home</option><option>Apartment</option><option>Shop or office</option><option>Factory or commercial building</option><option>Hotel</option></select></label>
            <label>Monthly electricity bill<select value={estimate.bill} onChange={event => setEstimate({ ...estimate, bill: event.target.value })}><option>Below ₹1,500</option><option>₹1,500–₹3,000</option><option>₹3,000–₹5,000</option><option>₹5,000–₹8,000</option><option>₹8,000–₹12,000</option><option>Above ₹12,000</option></select></label>
            <label>Roof access<select value={estimate.roof} onChange={event => setEstimate({ ...estimate, roof: event.target.value })}><option>Own roof</option><option>Shared apartment roof</option><option>Rented property</option><option>Not sure</option></select></label>
            <button className="btn" type="button" onClick={() => setShowRecommendation(true)}>See my recommendation</button>
          </div>
          {showRecommendation && <div className="recommendation-result" aria-live="polite">
            <b>Your initial recommendation</b>
            <p>For a {estimate.property.toLowerCase()} with a monthly bill of {estimate.bill.toLowerCase()}, a rooftop system around <strong>{recommendedKw} kW</strong> is a useful starting point. {estimate.roof === "Own roof" ? "Your own roof may make the first review more straightforward." : "Roof access and permission should be checked as part of the assessment."}</p>
            <div className="estimate-metrics">
              <div><span>Suggested system size</span><strong>{recommendedKw} kW</strong></div>
              <div><span>Possible generation</span><strong>~{monthlyGeneration} units/month</strong></div>
              <div><span>Indicative bill reduction</span><strong>{money(billLow * 0.6)}–{money(billHigh * 0.8)}/month</strong></div>
              <div><span>Possible bill after solar</span><strong>{money(billLow * 0.2)}–{money(billHigh * 0.4)}/month</strong></div>
              <div><span>Estimated installation</span><strong>{money(recommendedKw * 50000)}–{money(recommendedKw * 70000)}</strong></div>
            </div>
            <p className="estimate-note">Planning estimate only. Uses ₹8/unit and about 120 units per kW per month; bill reduction assumes 60–80% offset. Installation estimate is before any eligible subsidy and excludes batteries. Actual output, savings, and price depend on your roof, location, tariff, usage, and grid rules.</p>
            <a className="btn" href="#contact">Request a site assessment</a>
          </div>}
        </div></section>

        <section id="services"><div className="wrap">
          <div className="section-head"><div className="eyebrow">What we do</div><h2>Residential and commercial solar services in Bengaluru</h2><p>From rooftop solar for homes to solar panel installation planning for businesses, we start with the property, roof, and electricity needs. Solar can help generate electricity on site and reduce grid purchases when generation matches usage.</p></div>
          <div className="cards">{services.map(([icon, title, description]) => <article className="card" key={title}><div className="icon">{icon}</div><h3>{title}</h3><p>{description}</p></article>)}</div>
        </div></section>

        <section className="about" id="about"><div className="wrap about-grid">
          <div className="about-visual"><span>Clean power. Complete care.</span></div>
          <div className="about-copy"><div className="eyebrow">About Poornayoga</div><h2>Why choose Poornayoga Energy Solutions?</h2><p>We plan residential and commercial solar installations around how each property is used. Our team supports the process from site assessment and system design through installation and commissioning.</p>
            <ul className="ticks"><li>Rooftop solar options matched to usable roof space and electricity needs</li><li>Clear guidance on system sizing, expected generation, and project steps</li><li>Solar energy consulting for homes and business properties</li><li>Attention to quality, safety, and responsible project coordination</li></ul>
            <a className="btn" href="#contact">Talk to Our Team</a>
          </div>
          <div className="founder"><div><div className="eyebrow">Meet the Founder</div><h3>Varun</h3><p>Founder · Poornayoga Energy Solutions</p><p>Focused on making reliable solar energy solutions more accessible to homes and businesses.</p><p><strong>Email:</strong> <a href="mailto:varun00333@gmail.com">varun00333@gmail.com</a><br /><strong>Phone:</strong> <a href="tel:+919380588302">+91 93805 88302</a></p></div></div>
        </div></section>

        <section id="process"><div className="wrap">
          <div className="section-head"><div className="eyebrow">How it works</div><h2>Your solar journey, made simple</h2><p>A clear process helps you make an informed decision before installation begins.</p></div>
          <div className="process">{steps.map(([label, title, description]) => <div className="step" key={label}><b>{label}</b><h3>{title}</h3><p>{description}</p></div>)}</div>
        </div></section>

        <section className="cta"><div className="wrap cta-inner"><div><h2>Ready to explore solar in Bengaluru?</h2><p>Let’s discuss rooftop solar for your home or business property.</p></div><a className="btn" href="#contact">Get in Touch</a></div></section>

        <section className="contact" id="contact"><div className="wrap">
          <div className="section-head"><div className="eyebrow">Contact us</div><h2>Discuss solar for your Bengaluru property</h2><p>Tell us about your residential or commercial solar requirement. We’ll follow up to understand the site and next steps.</p></div>
          <div className="contact-grid">
            <div className="contact-info"><h3>Poornayoga Energy Solutions</h3><p>Powering a Brighter Tomorrow.</p>
              <div className="contact-item"><b>Phone</b><span><a href="tel:+919380588302">+91 93805 88302</a></span></div>
              <div className="contact-item"><b>Phone</b><span><a href="tel:+917795120577">+91 77951 20577</a></span></div>
              <div className="contact-item"><b>Company email</b><span><a href="mailto:Poornayogaenergysolutions@gmail.com">Poornayogaenergysolutions@gmail.com</a></span></div>
              <div className="contact-item"><b>Founder</b><span>Varun · <a href="mailto:varun00333@gmail.com">varun00333@gmail.com</a></span></div>
              <div className="contact-item"><b>Service area</b><span>Bengaluru, Karnataka · Contact us to confirm your location</span></div>
            </div>
            <form className="form" ref={formRef} onSubmit={submitEnquiry} noValidate>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="name">Your name</label>
                  <input id="name" name="name" autoComplete="name" placeholder="Enter your name" aria-describedby="name-error" required />
                  <p className="field-error" id="name-error" aria-live="polite" hidden />
                </div>
                <div className="field">
                  <label htmlFor="email">Email address <span className="field-optional">(optional)</span></label>
                  <input id="email" name="email" type="email" autoComplete="email" placeholder="name@example.com" aria-describedby="email-error" />
                  <p className="field-error" id="email-error" aria-live="polite" hidden />
                </div>
                <div className="field full phone-fields">
                  <div className="field phone-country">
                    <label htmlFor="country">Country code</label>
                    <select id="country" name="country" defaultValue={defaultCountry}>
                      {countries.map(({ code, dialCode, name }) => <option key={code} value={code}>{dialCode} · {name}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="phone">Mobile number</label>
                    <input id="phone" name="phone" type="tel" autoComplete="tel-national" placeholder="Enter your mobile number" aria-describedby="phone-error" required />
                  </div>
                  <p className="field-error" id="phone-error" aria-live="polite" hidden />
                </div>
                <div className="field"><label htmlFor="type">Project type</label><select id="type" name="type"><option>Residential solar</option><option>Commercial solar</option><option>Hotel and hospitality solar</option><option>Industrial solar</option><option>Battery storage</option><option>Other enquiry</option></select></div>
                <div className="field full"><label htmlFor="message">Tell us about your requirement</label><textarea id="message" name="message" placeholder="Property location, monthly electricity usage and available roof space" /></div>
                <div className="field full"><button className="btn" type="submit" disabled={submitting}>{submitting ? "Sending…" : "Submit Enquiry"}</button><p className="form-note" aria-live="polite">{status}</p></div>
              </div>
            </form>
          </div>
        </div></section>
      </main>

      <div className="floating-actions" aria-label="Quick contact links">
        <a className="social-button whatsapp" href="https://wa.me/919380588302" target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp at +91 93805 88302"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.7a8 8 0 0 1-11.8 7L4 20l1.3-4A8 8 0 1 1 20 11.7Z"/><path d="M9 8.4c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.4 0 .6.5.8 1.2 1.4 2 1.8.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.3.6-.2 1-1 1.5-2 1.6-1.2.1-2.7-.6-4.2-1.9-1.4-1.3-2.2-2.8-2.2-4 0-.5.4-1 .9-1.2Z"/></svg></a>
        <a className="social-button instagram" href="https://www.instagram.com/poornayogaenergysolutions/" target="_blank" rel="noreferrer" aria-label="Visit Poornayoga on Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle className="instagram-dot" cx="17.5" cy="6.8" r="1"/></svg></a>
        <a className="quote-float" href="#contact">Get a Quote <span aria-hidden="true">↗</span></a>
      </div>

      <footer><div className="wrap foot"><div><a className="brand" href="#home" aria-label="Poornayoga Energy home"><img className="brand-logo" src="/logo.jpg" alt="Poornayoga Energy — Powering a Brighter Tomorrow" /></a><p>© {new Date().getFullYear()} Poornayoga Energy Solutions. All rights reserved.</p></div><div className="foot-links"><a href="#services">Services</a><a href="#about">About</a><a href="#contact">Contact</a></div></div></footer>
    </>
  );
}

export default App;
