import phoneLibrary from "./vendor/libphonenumber-mobile-1.13.17.js";

const { getCountries, getCountryCallingCode, parsePhoneNumberFromString } = phoneLibrary;
const countryNames = new Intl.DisplayNames(["en"], { type: "region" });

export const defaultCountry = "IN";
export const countries = getCountries().map((code) => ({
  code,
  name: countryNames.of(code),
  dialCode: "+" + getCountryCallingCode(code),
})).sort((first, second) => first.name.localeCompare(second.name, "en"));

const callingCodes = new Map(countries.map(({ code, dialCode }) => [code, dialCode.slice(1)]));
const emailPattern = /^[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

export function validateEnquiryField(field, value, country) {
  if (field === "name") return value ? "" : "Enter your name.";
  if (field === "email") {
    if (value && (value.length > 254 || value.indexOf("@") > 64 || !emailPattern.test(value))) {
      return "Enter an email address like name@example.com.";
    }
    return "";
  }
  return validateMobile(value, country).error;
}

export function validateMobile(value, country) {
  const callingCode = callingCodes.get(country);
  if (country !== undefined && !callingCode) return { error: "Choose a country code." };
  if (!value) return { error: "Enter your mobile number." };
  if (value.length > 60 || !/^\+?[\d().\s-]+$/.test(value)) {
    return { error: "Enter a mobile number using digits, spaces or standard phone punctuation." };
  }
  const phone = parsePhoneNumberFromString(value, { defaultCountry: country ?? defaultCountry, extract: false });
  if (phone && callingCode && (phone.countryCallingCode !== callingCode || (phone.country && phone.country !== country))) {
    return { error: "Choose the country code that matches your mobile number." };
  }
  if (!phone?.isValid()) {
    return { error: "Enter a valid mobile number for the selected country." };
  }
  return { number: phone.number };
}

export function bindEnquiryValidation(form) {
  const country = form.elements.country;
  const fields = ["name", "phone", "email"];
  const touched = new Set();

  function showError(field) {
    const input = form.elements[field];
    const error = form.querySelector("#" + field + "-error");
    const message = validateEnquiryField(field, input.value.trim(), country.value);
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    error.textContent = message;
    error.hidden = !message;
    return message;
  }

  function revalidate(event) {
    const field = event.target.name === "country" ? "phone" : event.target.name;
    if (!fields.includes(field)) return;
    if (event.type === "focusout" && event.target.name !== "country") touched.add(field);
    if (touched.has(field)) showError(field);
  }

  function clearErrors() {
    touched.clear();
    for (const field of fields) {
      form.elements[field].removeAttribute("aria-invalid");
      const error = form.querySelector("#" + field + "-error");
      error.textContent = "";
      error.hidden = true;
    }
  }

  const events = ["focusout", "input", "change"];
  for (const event of events) form.addEventListener(event, revalidate);
  form.addEventListener("reset", clearErrors);

  return {
    read() {
      let firstInvalid;
      for (const field of fields) {
        touched.add(field);
        if (showError(field)) firstInvalid ||= form.elements[field];
      }
      if (firstInvalid) {
        firstInvalid.focus();
        return null;
      }
      const data = Object.fromEntries(new FormData(form));
      data.phone = validateMobile(data.phone.trim(), data.country).number;
      data.email = data.email.trim();
      return data;
    },
    disconnect() {
      for (const event of events) form.removeEventListener(event, revalidate);
      form.removeEventListener("reset", clearErrors);
    },
  };
}
