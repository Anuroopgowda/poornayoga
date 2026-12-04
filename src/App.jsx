import React, { useEffect, useRef, useState } from "react";
import { bindEnquiryValidation, countries, defaultCountry } from "./enquiry-validation.js";
import { bindCountryPicker } from "./country-picker.js";
import "./enquiry-form.css";
import "./solar-photos.css";
import "./solar-project-concept.css";
import "./solar-project-concept.js";

const services = [
  ["☀", "Solar for Large Hotels", "Solar installations planned around hotel electricity demand, available roof space, and day-to-day operations."],
  ["▦", "Commercial & Industrial Solar", "Solar installations for corporate campuses, warehouses, factories, and other large commercial facilities."],
  ["⚡", "Solar Design & Installation", "We compare ways to use your roof and parking area, then design the panel layout and supporting structures around the needs of your site."],
  ["▤", "Solar System Upgrades", "Discuss system expansion, inverter replacement and improvements to an existing solar setup."],
  ["▣", "Battery Storage", "Explore energy storage options to support backup needs and better energy management."],
  ["♧", "Energy Consultation", "Understand system sizing, site requirements, expected generation and the installation process."],
];

const steps = [
  ["01 / DISCOVER", "Understand your needs", "We discuss your electricity usage, goals, budget and site details."],
  ["02 / ASSESS", "Review the site", "Our designers assess roof structure, shading, site access, and electricity demand to find suitable locations for solar."],
  ["03 / PLAN", "Compare design options", "Review the recommended layout, supporting structures, pricing, and expected generation. See how each option affects usable space and day-to-day operations."],
  ["04 / DELIVER", "Install & commission", "Work is coordinated with appropriately qualified and authorised professionals."],
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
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
            <a href="#services" onClick={closeMenu}>Services</a>
            <a href="#process" onClick={closeMenu}>Our Process</a>
            <a href="#about" onClick={closeMenu}>About</a>
            <a href="#contact" onClick={closeMenu}>Contact</a>
          </nav>
          <a className="btn" href="#contact">Get a Quote</a>
          <button className="menu" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="wrap hero-grid">
            <div>
              <div className="eyebrow">Commercial solar design & installation</div>
              <h1>Make more of your <span>property.</span></h1>
              <p>For companies, industrial facilities, and large hotels, our designers look for ways to put existing space to work. We compare rooftop layouts, solar parking canopies, and mounting options to recommend a design that fits your electricity needs and how your property operates.</p>
              <div className="hero-actions">
                <a className="btn" href="#contact">Request a Free Consultation</a>
                <a className="btn outline" href="#project-concept">Explore a Project Concept</a>
              </div>
            </div>
            <figure className="solar-photo solar-photo--hero">
              <img src="/industrial-roof-solar-array.jpg" alt="Aerial view of solar panels covering a large industrial roof" width="1280" height="960" decoding="async" fetchPriority="high" />
            </figure>
          </div>
        </section>

        <div className="trust"><div className="wrap trust-grid">
          <div><strong>Hotel & Hospitality Solar</strong><span>For large hotels and resorts</span></div>
          <div><strong>Commercial Solar</strong><span>For companies and industrial facilities</span></div>
          <div><strong>End-to-End Support</strong><span>From consultation to commissioning</span></div>
        </div></div>

        <solar-project-concept image-src="/commercial-solar-site-concept.jpg" before-src="/commercial-solar-site-before.jpg" />

        <section id="services"><div className="wrap">
          <div className="section-head"><div className="eyebrow">What we do</div><h2>Solar for commercial properties</h2><p>We assess your site and electricity usage, then plan a solar installation around your facility’s operating needs.</p></div>
          <div className="cards">{services.map(([icon, title, description]) => <article className="card" key={title}><div className="icon">{icon}</div><h3>{title}</h3><p>{description}</p></article>)}</div>
        </div></section>

        <section className="about" id="about"><div className="wrap about-grid">
          <div className="about-visual"><span>Clean power. Complete care.</span></div>
          <div className="about-copy"><div className="eyebrow">About Poornayoga</div><h2>A brighter future starts with a smarter energy choice.</h2><p>Poornayoga Energy Solutions is being built around a simple idea: make clean energy easier to understand and adopt. We aim to bring customers clear guidance, thoughtful system planning and dependable project support.</p>
            <ul className="ticks"><li>Solutions planned around your site and energy needs</li><li>Clear communication at every project stage</li><li>Focus on quality, safety and responsible execution</li><li>Support for residential and business requirements</li></ul>
            <a className="btn" href="#contact">Talk to Our Team</a>
          </div>
          <div className="founder"><div><div className="eyebrow">Meet the Founder</div><h3>Varun</h3><p>Founder · Poornayoga Energy Solutions</p><p>Focused on making reliable solar energy solutions more accessible to homes and businesses.</p><p><strong>Email:</strong> <a href="mailto:varun00333@gmail.com">varun00333@gmail.com</a><br /><strong>Phone:</strong> <a href="tel:+919380588302">+91 93805 88302</a></p></div></div>
        </div></section>

        <section id="process"><div className="wrap">
          <div className="section-head"><div className="eyebrow">How it works</div><h2>Your solar journey, made simple</h2><p>A clear process helps you make an informed decision before installation begins.</p></div>
          <div className="process">{steps.map(([label, title, description]) => <div className="step" key={label}><b>{label}</b><h3>{title}</h3><p>{description}</p></div>)}</div>
        </div></section>

        <section className="about" id="about"><div className="wrap about-grid">
          <figure className="solar-photo solar-photo--about">
            <img src="/commercial-roof-solar-array.jpg" alt="Solar panels installed across commercial rooftops" width="1280" height="960" decoding="async" loading="lazy" />
          </figure>
          <div className="about-copy"><div className="eyebrow">About Poornayoga</div><h2>Solar planning starts with how you use your property.</h2><p>Poornayoga Energy Solutions Private Limited plans and installs solar systems for commercial, industrial, and hospitality clients. We support each project from site assessment and system design through installation and commissioning.</p>
            <ul className="ticks"><li>Solutions planned around your site and energy needs</li><li>Clear communication at every project stage</li><li>Focus on quality, safety and responsible execution</li><li>Project planning for commercial, industrial, and hospitality sites</li></ul>
            <a className="btn" href="#contact">Talk to Our Team</a>
          </div>
          <div className="founder"><div><div className="eyebrow">Meet the Founder</div><h3>Varun</h3><p>Founder · Poornayoga Energy Solutions Private Limited</p><p>Focused on delivering reliable solar installations for companies and large hotels.</p><p><strong>Email:</strong> <a href="mailto:varun00333@gmail.com">varun00333@gmail.com</a><br /><strong>Phone:</strong> <a href="tel:+919380588302">+91 93805 88302</a></p></div></div>
        </div></section>

        <section className="cta"><div className="wrap cta-inner"><div><h2>Ready to explore solar?</h2><p>Let’s discuss solar for your company, industrial facility, or hotel.</p></div><a className="btn" href="#contact">Get in Touch</a></div></section>

        <section className="contact" id="contact"><div className="wrap">
          <div className="section-head"><div className="eyebrow">Contact us</div><h2>Let's start a conversation</h2><p>Tell us about your commercial solar project and the site where you plan to install it.</p></div>
          <div className="contact-grid">
            <div className="contact-info"><h3>Poornayoga Energy Solutions</h3><p>Powering a Brighter Tomorrow.</p>
              <div className="contact-item"><b>Phone</b><span><a href="tel:+919380588302">+91 93805 88302</a></span></div>
              <div className="contact-item"><b>Company email</b><span><a href="mailto:Poornayogaenergysolutions@gmail.com">Poornayogaenergysolutions@gmail.com</a></span></div>
              <div className="contact-item"><b>Founder</b><span>Varun · <a href="mailto:varun00333@gmail.com">varun00333@gmail.com</a></span></div>
              <div className="contact-item"><b>Office</b><span>Karnataka, India · Contact us for service locations</span></div>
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
                <div className="field"><label htmlFor="type">Project type</label><select id="type" name="type"><option>Commercial solar</option><option>Hotel and hospitality solar</option><option>Industrial solar</option><option>Battery storage</option><option>Other enquiry</option></select></div>
                <div className="field full"><label htmlFor="message">Tell us about your requirement</label><textarea id="message" name="message" placeholder="Property location, monthly electricity usage and available roof space" /></div>
                <div className="field full"><button className="btn" type="submit" disabled={submitting}>{submitting ? "Sending…" : "Submit Enquiry"}</button><p className="form-note" aria-live="polite">{status}</p></div>
              </div>
            </form>
          </div>
        </div></section>
      </main>

      <footer><div className="wrap foot"><div><a className="brand" href="#home" aria-label="Poornayoga Energy home"><img className="brand-logo" src="/logo.jpg" alt="Poornayoga Energy — Powering a Brighter Tomorrow" /></a><p>© {new Date().getFullYear()} Poornayoga Energy Solutions. All rights reserved.</p></div><div className="foot-links"><a href="#services">Services</a><a href="#about">About</a><a href="#contact">Contact</a></div></div></footer>
    </>
  );
}

export default App;
