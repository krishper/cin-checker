(function () {
  "use strict";
  function validateLLPIN(raw) {
    const value = raw.trim().toUpperCase();
    const normalized = value.replace(/-/g, "");
    const errors = [];
    if (!value) return { raw, normalized, kind: "LLP (LLPIN)", valid: false, errors: ["Enter an LLPIN."] };
    if (!/^[A-Z]{3}-?\d{4}$/.test(value)) {
      if (!/^[A-Z]/.test(value)) errors.push("LLPIN must begin with three letters.");
      else if (!/^[A-Z]{3}/.test(value)) errors.push("LLPIN must contain exactly three letters before the number.");
      if (!/^[A-Z]{3}-?\d{4}$/.test(value) && /^[A-Z]{3}/.test(value)) {
        errors.push("After the three letters, enter four digits. A single hyphen is optional.");
      }
      if (value.length !== 7 && value.length !== 8) errors.push(`LLPIN must be 7 characters, or 8 including the optional hyphen; received ${value.length}.`);
      if (!errors.length) errors.push("Expected format: AAA1234 or AAA-1234.");
    }
    const valid = errors.length === 0;
    return {
      raw, normalized, kind: "LLP (LLPIN)", valid,
      errors,
      fields: valid ? { prefix: normalized.slice(0, 3), serial: normalized.slice(3), format: "3 letters + 4 digits" } : undefined
    };
  }
  window.validateLLPIN = validateLLPIN;
})();
