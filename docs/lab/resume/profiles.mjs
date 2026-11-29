const services = {
  linkedin: { label: "LinkedIn", host: "linkedin.com", path: /^\/in\/[^/\s]+\/?$/i },
  github: { label: "GitHub", host: "github.com", path: /^\/[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?\/?$/i }
};

export function profileURL(service, value) {
  const config = services[service];
  const raw = String(value || "").trim();
  if (!config || !raw) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
    if (url.hostname.toLowerCase().replace(/^www\./, "") !== config.host ||
        url.username || url.password || url.port || !config.path.test(url.pathname)) return "";
    return "https://" + (service === "linkedin" ? "www." : "") + config.host + url.pathname.replace(/\/$/, "");
  } catch {
    return "";
  }
}

export function applicationContact(person) {
  const urls = {};
  for (const service of Object.keys(services)) urls[service] = profileURL(service, person[service]);
  const embedded = /(^|[\s(,;|·•])((?:https?:\/\/)?(?:www\.)?(?:linkedin\.com\/in\/|github\.com\/)[^\s)·•|,;]+)/gi;
  const line = String(person.contact || "").replace(embedded, (whole, separator, raw) => {
    const service = /^(?:https?:\/\/)?(?:www\.)?linkedin\./i.test(raw) ? "linkedin" : "github";
    const url = profileURL(service, raw.replace(/[.!]+$/, ""));
    if (!url) return whole;
    if (!urls[service]) urls[service] = url;
    return separator;
  }).replace(/[\s·•|,;]+$/g, "").replace(/^[\s·•|,;]+/g, "")
    .replace(/(?:\s*[·•|;]\s*){2,}/g, " · ").replace(/\s{2,}/g, " ").trim();
  const links = Object.keys(services).filter((key) => urls[key]).map((key) => ({
    label: services[key].label, url: urls[key],
    handle: key === "github" ? "@" + new URL(urls[key]).pathname.slice(1) : new URL(urls[key]).pathname
  }));
  return { line, links };
}
