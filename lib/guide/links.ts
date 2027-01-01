const LINK = /\n*\[([^\]\n]+)\]\((\/life\/(?:guide\/[a-z/-]+|city))\)/g;

/** Added below an answer by the app, never by the model, so they always lead somewhere. */
export function guideLinks(list: { href: string; title: string }[]): string {
  return list.map((p) => `\n\n[${p.title}](${p.href})`).join("");
}

/** Takes the links off again: for showing them as links, and out of what the model reads. */
export function splitGuideLinks(content: string) {
  return {
    text: content.replace(LINK, ""),
    links: [...content.matchAll(LINK)].map(([, title, href]) => ({ title, href })),
  };
}
