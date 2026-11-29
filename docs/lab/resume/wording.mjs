const products = [
  ["GitHub", /\bgit[ -]?hub\b/gi, "https://github.com/"],
  ["LinkedIn", /\blink(?:ed|d)[ -]?in\b/gi, "https://www.linkedin.com/"],
  ["HubSpot", /\bhub[ -]?sp(?:ot|ott)\b/gi, "https://www.hubspot.com/"],
  ["Hootsuite", /\bhoot[ -]?(?:suite|suit)\b/gi, "https://www.hootsuite.com/"],
  ["Salesforce", /\b(?:salesforce|salesforse|saleforce|salesforece)\b/gi, "https://www.salesforce.com/"],
  ["ArcGIS", /\barc[ -]?gis\b/gi, "https://www.esri.com/en-us/arcgis/about-arcgis/overview"],
  ["Power BI", /\bpower[ -]?b\.?i\b/gi, "https://www.microsoft.com/en-us/power-platform/products/power-bi"],
  ["Power Automate", /\bpower[ -]?automate\b/gi, "https://www.microsoft.com/en-us/power-platform/products/power-automate"],
  ["SAP Ariba", /\bsap[ -]+ar{1,2}iba\b/gi, "https://learning.sap.com/products/intelligent-spend-management/ariba"],
  ["SAP Concur", /\bsap[ -]+conc(?:ur|urr|ure)\b/gi, "https://www.concur.com/"],
  ["ICIMS", /\bicims\b/gi, "https://www.icims.com/company/newsroom/brand/"]
];
const internal = /\b(?:(?:buy|by)[ -]?flow|people[ -]?central|agent[ -]?os)\b/gi;
const stock = /\b(?:results[- ]driven (?:professional|leader)|proven track record|seasoned professional|dynamic self[- ]starter|leverag(?:e|ing) synergies|thought leader with a passion)\b/gi;
const addresses = /(?:https?:\/\/|www\.)[^\s]+|[\w.+-]+@[\w.-]+\.[\w-]+|\b(?:[\w-]+\.)+(?:com|org|net|io|edu|dev)\b(?:\/[^\s]*)?/gi;

export function wordingChecks(text) {
  const findings = [];
  const seen = new Set();
  for (const part of String(text || "").split(addresses)) {
    const add = (match, data) => {
      if (seen.has(match[0])) return;
      seen.add(match[0]);
      findings.push({ original: match[0], ...data });
    };
    for (const [name, pattern, url] of products) {
      for (const match of part.matchAll(pattern)) {
        if (match[0] === name || (name === "ICIMS" && match[0] === "iCIMS")) continue;
        add(match, { suggestion: "The publisher uses “" + name + "”.", url });
      }
    }
    for (const match of part.matchAll(internal))
      add(match, { suggestion: "Check this internal software name against your employer’s materials." });
    for (const match of part.matchAll(stock))
      add(match, { suggestion: "Name a decision you made, a customer you helped, or a result you can explain." });
  }
  return findings;
}
