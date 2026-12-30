
# FileSure CIN & LLPIN Checker

A responsive web application for validating and decoding Indian Corporate Identity Numbers (CIN) and Limited Liability Partnership Identification Numbers (LLPIN).

## Overview

The CIN & LLPIN Checker allows users to enter multiple company and LLP identification numbers and receive structured validation results.

It is designed for professionals such as Chartered Accountants, legal practitioners, business owners and anyone who needs to inspect Indian corporate identification numbers.

## Features

- **Bulk validation:** Enter up to 500 CINs and LLPINs, one identifier per line.
- **CIN decoding:** Identify listing status, industry code, state, incorporation year, company type and ROC registration number.
- **LLPIN validation:** Check LLPIN structure and formatting.
- **Error reporting:** Explain incorrect lengths, invalid characters, unsupported codes and formatting issues.
- **Result filtering:** Separate valid and invalid identifiers.
- **Detailed results:** Inspect decoded information for individual entries.
- **CSV export:** Download validation results for further use.
- **Copy results:** Copy processed information easily.
- **Responsive interface:** Works on desktop, tablet and mobile devices.
- **Light and dark themes:** Switch between themes using the sun/moon control.
- **Privacy-conscious processing:** Identifier validation takes place locally in the browser. No backend submission is required for the core validation functionality.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling, responsive layouts and themes |
| JavaScript | Validation and application functionality |
| GitHub | Source code management |
| GitHub Pages | Static website hosting |

## Running Locally

### Requirements

- Windows, macOS or Linux
- Visual Studio Code or another code editor
- A modern web browser

### Steps

1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Open `index.html`.
4. Run it using the VS Code Live Server extension, or open the file directly in a browser.
5. Enter CINs or LLPINs and inspect the results.

## Deployment

The application can be hosted free using GitHub Pages.

1. Create a public GitHub repository.
2. Upload the complete project files to the repository root.
3. Navigate to **Settings → Pages**.
4. Select **Deploy from a branch**.
5. Choose the `main` branch and `/ (root)` directory.
6. Save the settings.
7. Wait for GitHub Pages to complete deployment.
8. Open the public website URL and verify that it works.

## Validation Scope and Limitations

This application performs structural validation and decoding. It is not a live connection to the Ministry of Corporate Affairs (MCA) registry.

A structurally valid CIN or LLPIN does not independently establish that an entity:
- Is officially registered.
- Is currently active.
- Is compliant with filing requirements.
- Has current company details matching the decoded information.

The CIN industry segment is checked according to the implemented format rules. Full verification against every historical and current industry classification requires a maintained reference dataset.

State and company-type codes are interpreted using the reference data included in the application. Unrecognised or historical codes should be reported carefully rather than automatically treated as proof of an invalid registration.

LLPIN validation is separate from CIN decoding. LLPIN characters do not encode the same listing, state and incorporation-year information as a CIN.

For official company and LLP information, refer to the MCA portal.

## Official References

- [Ministry of Corporate Affairs](https://www.mca.gov.in/)
- [MCA Corporate Data Management Metadata](https://www.mcacdm.nic.in/docs/metadata.pdf)
- [MCA Find LLPIN Service](https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-llpin.html)
- [MoSPI Instruction Manual](https://mospi.gov.in/sites/default/files/asi_results/Instruction-Manual-2023-24.pdf)

## Project Structure

```text
cin-checker/
│
├── index.html
├── favicon.ico
├── README.md
│
├── css/
│   └── style.css
│
├── js/
│   ├── data.js
│   ├── cin-validator.js
│   ├── llpin-validator.js
│   └── app.js
│
└── ai-chats/
    └── README.md
```

## AI-Assisted Development

AI tools were used during development for research assistance, application planning, interface implementation, debugging and reviewing validation logic.

The original AI conversations used during development are maintained separately in the `ai-chats/` directory as unedited Markdown exports.

## Future Improvements

- Integration with official MCA data sources where permitted.
- Live company and LLP master-data verification.
- Expanded historical code reference datasets.
- Improved validation coverage for unusual and legacy identifiers.
- Additional export formats and reporting options.

## License

This project was developed as a take-home technical assessment for FileSure.
