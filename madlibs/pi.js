// Helper function to escape special characters
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 1. Find and replace plan numbers
function planNumbers(startingChar, totalLength) {
  const digitCount = totalLength - startingChar.length;
  if (digitCount < 0) return {};

  const escapedChar = escapeRegExp(startingChar);
  const patternStr = `${escapedChar}\\d{${digitCount}}(?=[^a-zA-Z0-9]|$)`;

  return {
    patternStr: patternStr,
    data: {
      text: "[REDACTED]",
      source: "user",
      isDynamicRegex: true
    }
  };
}

// 2. Emails Filter
function findEmails() {
  const emailPattern = "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}(?=[^a-zA-Z0-9]|$)";
  return {
    patternStr: emailPattern,
    data: {
      text: "[EMAIL REDACTED]",
      source: "user",
      isDynamicRegex: true
    }
  };
}

// 3. Phone Numbers Filter
function findPhones() {
  // Catches local numbers, hyphens, spaces, dots, and optional country codes:
  // e.g., 123-456-7890, (123) 456-7890, +1 123 456 7890
  const phonePattern = "(?:\\+?\\d{1,3}[- .]?)?\\(?\\d{3}\\)?[- .]?\\d{3}[- .]?\\d{4}(?=[^a-zA-Z0-9]|$)";
  return {
    patternStr: phonePattern,
    data: {
      text: "[PHONE REDACTED]",
      source: "user",
      isDynamicRegex: true
    }
  };
}

// 4. Credit Cards Filter
function findCreditCards() {
  // Catches standard 15 or 16 digit cards separated by spaces, hyphens, or nothing
  const cardPattern = "\\b\\d{4}[- .]?\\d{4}[- .]?\\d{4}[- .]?\\d{4,5}(?=[^a-zA-Z0-9]|$)";
  return {
    patternStr: cardPattern,
    data: {
      text: "[CARD REDACTED]",
      source: "user",
      isDynamicRegex: true
    }
  };
}

// 5. National IDs / SSN Filter
function findNationalIDs() {
  // Catches standard US SSN format (XXX-XX-XXXX) or similar 9-digit dash formats
  const ssnPattern = "\\b\\d{3}-\\d{2}-\\d{4}(?=[^a-zA-Z0-9]|$)";
  return {
    patternStr: ssnPattern,
    data: {
      text: "[ID REDACTED]",
      source: "user",
      isDynamicRegex: true
    }
  };
}

// 6. IP Addresses Filter
function findIPAddresses() {
  // Catches IPv4 format like 192.168.1.1
  const ipPattern = "\\b\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}(?=[^a-zA-Z0-9]|$)";
  return {
    patternStr: ipPattern,
    data: {
      text: "[IP REDACTED]",
      source: "user",
      isDynamicRegex: true
    }
  };
}

// 7. Numeric Dates of Birth Filter
function findDatesOfBirth() {
  // Catches formats like MM/DD/YYYY, DD-MM-YYYY, or YYYY/MM/DD using forward slashes, dots, or dashes
  const dobPattern = "\\b\\d{1,4}[-/.]\\d{1,4}[-/.]\\d{2,4}(?=[^a-zA-Z0-9]|$)";
  return {
    patternStr: dobPattern,
    data: {
      text: "[DATE REDACTED]",
      source: "user",
      isDynamicRegex: true
    }
  };
}