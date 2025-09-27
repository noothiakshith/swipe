import * as pdfjsLib from "pdfjs-dist";

// Ensure worker is loaded properly (needed for pdfjs-dist in Vite/React)
import pdfWorker from "pdfjs-dist/build/pdf.worker?url";
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

/**
 * Extracts the candidate's name from the resume text.
 */
const extractName = (text) => {
  const lines = text.trim().split("\n");
  if (lines.length > 0) {
    const firstLine = lines[0].trim();
    const words = firstLine.split(/\s+/);
    if (words.length >= 2 && words.length <= 4) {
      if (/^[A-Za-z\s'-]+$/.test(firstLine)) {
        return firstLine;
      }
    }
  }
  return null;
};

/**
 * Extracts an email address.
 */
const extractEmail = (text) => {
  const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/;
  const match = text.match(emailRegex);
  return match ? match[0] : null;
};

/**
 * Extracts a phone number.
 */
const extractPhone = (text) => {
  const phoneRegex =
    /(\+?\d{1,3}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?(\d{3}[-.\s]?\d{4})/;
  const match = text.match(phoneRegex);
  return match ? match[0].trim() : null;
};

/**
 * Parse resume PDF in the browser using pdfjs-dist
 */
export const parseResume = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (event) => {
      try {
        const pdfData = new Uint8Array(event.target.result);
        const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;

        let textContent = "";
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const strings = content.items.map((item) => item.str).join(" ");
          textContent += strings + "\n";
        }

        const name = extractName(textContent);
        const email = extractEmail(textContent);
        const phone = extractPhone(textContent);

        resolve({ name, email, phone });
      } catch (error) {
        console.error("Failed to parse PDF:", error);
        reject("Error parsing the PDF file. It might be corrupted.");
      }
    };

    reader.onerror = (error) => {
      console.error("File reading error:", error);
      reject("Failed to read the file.");
    };

    reader.readAsArrayBuffer(file);
  });
};
