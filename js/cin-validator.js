(function () {
  "use strict";
  const data = window.CIN_DATA;

  function validateCIN(raw) {
    const value = raw.trim().toUpperCase();
    const errors = [];
    if (!value) return { raw, normalized: value, kind: "CIN", valid: false, errors: ["Enter a CIN."] };

    if (value.length !== 21) {
      errors.push(`CIN must contain exactly 21 characters; received ${value.length}.`);
    }
    if (!/^[A-Z0-9]+$/.test(value)) {
      errors.push("CIN can contain only letters and digits; remove spaces or special characters.");
    }

    const shape = /^([LU])(\d{5})([A-Z]{2})(\d{4})([A-Z]{3})(\d{6})$/;
    const match = value.match(shape);

    if (!match) {
      if (value.length === 21) {
        if (!/^[LU]/.test(value)) errors.push("The first character must be L (listed) or U (unlisted).");
        if (!/^[LU]\d{5}/.test(value)) errors.push("Characters 2–6 must be a five-digit industry code.");
        if (!/^[LU]\d{5}[A-Z]{2}/.test(value)) errors.push("Characters 7–8 must be a two-letter state/UT code.");
        if (!/^[LU]\d{5}[A-Z]{2}\d{4}/.test(value)) errors.push("Characters 9–12 must be a four-digit incorporation year.");
        if (!/^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}/.test(value)) errors.push("Characters 13–15 must be a three-letter company type code.");
        if (!/^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/.test(value)) errors.push("Characters 16–21 must be a six-digit ROC registration number.");
      }
      return { raw, normalized: value, kind: "Company (CIN)", valid: false, errors: [...new Set(errors)] };
    }

    const [, listing, industry, stateCode, yearText, typeCode, rocNumber] = match;
    const year = Number(yearText);
    if (!data.states[stateCode]) errors.push(`Unrecognised state/UT code "${stateCode}" in characters 7–8.`);
    if (year < 1857 || year > new Date().getFullYear()) errors.push(`Incorporation year ${year} is outside the supported range (1857–${new Date().getFullYear()}).`);
    if (!data.companyTypes[typeCode]) errors.push(`Unrecognised company type code "${typeCode}" in characters 13–15.`);
    if (rocNumber === "000000") errors.push("ROC registration number cannot be 000000.");

    return {
      raw, normalized: value, kind: "Company (CIN)", valid: errors.length === 0, errors,
      fields: {
        listing: listing === "L" ? "Listed" : "Unlisted",
        industry, stateCode, state: data.states[stateCode] || `Unknown (${stateCode})`,
        year: yearText, typeCode, companyType: data.companyTypes[typeCode] || `Unknown (${typeCode})`,
        rocNumber
      }
    };
  }

  window.validateCIN = validateCIN;
})();
