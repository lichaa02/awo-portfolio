export const name = "Lisandro Islas";
export const site = "https://lisandroislas.com";
export const email = "lisandro@lisandroislas.com";

export function mailto(subject: string, body?: string) {
  const draft = body === undefined ? "" : "&body=" + encodeURIComponent(body);
  return "mailto:" + email + "?subject=" + encodeURIComponent(subject) + draft;
}
