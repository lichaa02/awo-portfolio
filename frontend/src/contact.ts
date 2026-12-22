export const name = "Lisandro Islas";
export const site = "https://lisandroislas.com";
export const email = "lisandro@lisandroislas.com";

// Set only after testing the public 30-minute Google Calendar page signed out.
// An empty value keeps consultation requests in the visitor's email app.
export const calendarBookingUrl: string = "";

export function mailto(subject: string, body?: string) {
  const draft = body === undefined ? "" : "&body=" + encodeURIComponent(body);
  return "mailto:" + email + "?subject=" + encodeURIComponent(subject) + draft;
}
