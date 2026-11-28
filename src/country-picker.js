import { countries } from "./enquiry-validation.js";

const aliases = { AE: "UAE", GB: "UK", US: "USA" };
const countryByCode = new Map(countries.map(country => [country.code, country]));

export function bindCountryPicker(form) {
  const select = form.elements.country;
  const field = select.parentElement;
  const label = field.querySelector("label");
  const picker = document.createElement("div");
  picker.className = "country-picker";
  picker.innerHTML = `
    <button class="country-trigger" type="button" aria-expanded="false">
      <span class="country-selected-code"></span>
    </button>
    <div class="country-panel" hidden>
      <input type="search" aria-label="Search country or code" placeholder="Search country or code" autocomplete="off">
      <ul class="country-options" aria-label="Countries and calling codes"></ul>
      <p class="country-empty" role="status" hidden>No matching countries.</p>
    </div>
  `;

  const trigger = picker.querySelector(".country-trigger");
  const selectedCode = picker.querySelector(".country-selected-code");
  const panel = picker.querySelector(".country-panel");
  const search = panel.querySelector("input");
  const results = panel.querySelector(".country-options");
  const empty = panel.querySelector(".country-empty");
  trigger.id = select.id + "-trigger";
  panel.id = select.id + "-panel";
  trigger.setAttribute("aria-controls", panel.id);

  function syncSelection() {
    const country = countryByCode.get(select.value);
    selectedCode.textContent = country?.dialCode ?? "Select";
    trigger.setAttribute("aria-label", country ? `Country code, ${country.dialCode} ${country.name}` : "Country code");
  }

  function close(restoreFocus = false) {
    panel.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    if (restoreFocus) trigger.focus();
  }

  function renderResults() {
    const query = search.value.trim().toLowerCase();
    const matches = countries.filter(({ code, name, dialCode }) => (
      name.toLowerCase().includes(query)
      || dialCode.startsWith(query)
      || dialCode.slice(1).startsWith(query)
      || code.toLowerCase() === query
      || aliases[code]?.toLowerCase() === query
    ));
    const rows = matches.map(({ code, name, dialCode }) => {
      const row = document.createElement("li");
      const option = document.createElement("button");
      const countryName = document.createElement("span");
      const callingCode = document.createElement("span");
      option.type = "button";
      option.tabIndex = -1;
      option.dataset.country = code;
      option.setAttribute("aria-pressed", String(select.value === code));
      countryName.textContent = name;
      callingCode.textContent = dialCode;
      option.append(countryName, callingCode);
      row.append(option);
      return row;
    });
    results.replaceChildren(...rows);
    results.scrollTop = 0;
    empty.hidden = rows.length > 0;
  }

  function choose(event) {
    const option = event.target.closest("button[data-country]");
    if (!option) return;
    select.value = option.dataset.country;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    close(true);
  }

  function toggle() {
    if (!panel.hidden) {
      close();
      return;
    }
    search.value = "";
    renderResults();
    panel.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    search.focus();
  }

  function handleKeys(event) {
    if (panel.hidden || event.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Enter"].includes(event.key)) return;
    const options = [...results.querySelectorAll("button")];
    const index = options.indexOf(event.target);
    if (event.key === "Enter") {
      if (event.target === search) {
        event.preventDefault();
        options[0]?.click();
      }
      return;
    }
    if (event.target !== search && index < 0) return;
    event.preventDefault();
    if (event.key === "ArrowDown") options[index + 1]?.focus();
    else if (index > 0) options[index - 1].focus();
    else if (index === 0) search.focus();
    else options.at(-1)?.focus();
  }

  function closeOnBlur(event) {
    if (event.relatedTarget && !picker.contains(event.relatedTarget)) close();
  }

  function closeOnOutsidePointer(event) {
    if (!panel.hidden && !field.contains(event.target)) close();
  }

  function reset() {
    close();
    // The reset event runs before the browser restores the select's default.
    queueMicrotask(syncSelection);
  }

  select.hidden = true;
  label.htmlFor = trigger.id;
  field.append(picker);
  syncSelection();
  trigger.addEventListener("click", toggle);
  search.addEventListener("input", renderResults);
  results.addEventListener("click", choose);
  picker.addEventListener("keydown", handleKeys);
  picker.addEventListener("focusout", closeOnBlur);
  select.addEventListener("change", syncSelection);
  form.addEventListener("reset", reset);
  document.addEventListener("pointerdown", closeOnOutsidePointer);

  return () => {
    document.removeEventListener("pointerdown", closeOnOutsidePointer);
    form.removeEventListener("reset", reset);
    select.removeEventListener("change", syncSelection);
    picker.remove();
    label.htmlFor = select.id;
    select.hidden = false;
  };
}
