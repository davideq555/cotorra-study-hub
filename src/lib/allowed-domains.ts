export const ALLOWED_DOMAIN_GROUPS: { label: string; domains: string[] }[] = [
  { label: "Google", domains: ["drive.google.com", "docs.google.com"] },
  {
    label: "Video",
    domains: ["youtube.com", "youtu.be", "youtube-nocookie.com", "vimeo.com"],
  },
  { label: "Repositorios", domains: ["github.com", "gitlab.com", "bitbucket.org"] },
  { label: "Nube", domains: ["dropbox.com", "1drv.ms", "live.com"] },
  {
    label: "Compartir archivos",
    domains: ["mediafire.com", "mega.nz", "wetransfer.com", "sendgb.com"],
  },
  {
    label: "Académico",
    domains: [
      "researchgate.net",
      "academia.edu",
      "arxiv.org",
      "sciencedirect.com",
      "springer.com",
    ],
  },
  {
    label: "Visores / presentaciones",
    domains: ["pdfhost.io", "scribd.com", "slideshare.net", "canva.com"],
  },
  { label: "Archivo", domains: ["archive.org", "web.archive.org"] },
];

export const ALLOWED_DOMAINS = ALLOWED_DOMAIN_GROUPS.flatMap((g) => g.domains);

export function isAllowedUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
    return ALLOWED_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
  } catch {
    return false;
  }
}
