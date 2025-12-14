import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { accessToken, movie, plan } = await req.json();

    if (!accessToken) {
      return NextResponse.json({ ok: false, error: "No access token" }, { status: 401 });
    }

    const body = {
      summary: `🎬 Ver: ${movie.title}`,
      location: `${movie.cine} – ${plan.city || "Lima"}`,
      description: `Género: ${movie.genre}\nDuración: ${movie.duration} min\n${movie.cinemas > 0 ? `Disponible en ${movie.cinemas} cines` : ""}\n\n🎫 Creado desde Cines Perú`,
      start: { dateTime: plan.startISO, timeZone: "America/Lima" },
      end: { dateTime: plan.endISO, timeZone: "America/Lima" },
      reminders: {
        useDefault: false,
        overrides: [
          { method: "popup", minutes: 24 * 60 }, // 1 día antes
          { method: "popup", minutes: 120 },     // 2 horas antes
        ],
      },
    };

    const response = await fetch(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Google Calendar API error:", errorText);
      return NextResponse.json({ ok: false, error: errorText }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({ ok: true, eventLink: data.htmlLink, eventId: data.id });
  } catch (error) {
    console.error("Error creating calendar event:", error);
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}
