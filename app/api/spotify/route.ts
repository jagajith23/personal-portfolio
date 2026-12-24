import { NextResponse } from "next/server";

const tracks = [
  { title: "Let Her Go", artist: "Passenger" },
  { title: "Iris", artist: "Goo Goo Dolls" },
  { title: "Love Me Again", artist: "John Newman" },
  { title: "Line Without a Hook", artist: "Ricky Montgomery" },
  { title: "Love Me Not", artist: "Ravyn Lenae" },
  { title: "Let Down", artist: "Radiohead" },
  { title: "Atlantis", artist: "Seafret" },
  { title: "Golden Brown", artist: "The Stranglers" },
  { title: "A Thousand Years", artist: "Christina Perri" },
  { title: "The Night We Met", artist: "Lord Huron" },
  { title: "Heat Waves", artist: "Glass Animals" },
  { title: "End of Beginning", artist: "Djo" },
  { title: "Talking to the Moon", artist: "Bruno Mars" },
  { title: "Those Eyes", artist: "New West" },
  { title: "Middle of the Night", artist: "Elley Duhé" },
  { title: "Riptide", artist: "Vance Joy" },
  { title: "Only Love Can Hurt Like This", artist: "Paloma Faith" },
  { title: "I Want It That Way", artist: "Backstreet Boys" },
  { title: "Safe and Sound", artist: "Taylor Swift" },
  { title: "My Way", artist: "Frank Sinatra" },
  { title: "Driver's License", artist: "Olivia Rodrigo" },
  { title: "Paradise", artist: "Coldplay" },
  { title: "Where Is My Mind?", artist: "Pixies" },
  { title: "Can't Help Falling in Love", artist: "Elvis Presley" },
  { title: "The Winner Takes It All", artist: "ABBA" },
  { title: "Forever", artist: "Chris Brown" },
  { title: "Sign of the Times", artist: "Harry Styles" },
].map((track) => ({
  ...track,
  searchQuery: `${track.artist} ${track.title}`,
}));

type Song = {
  title: string;
  artist: string;
  albumArt: string;
  audioSrc: string;
};

// Previews are looked up here rather than in the browser: iTunes search sends
// no CORS headers when it rate-limits, which showed up as console errors.
async function lookup(searchQuery: string): Promise<Song | null> {
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(searchQuery)}&media=music&entity=song&limit=1`,
      { next: { revalidate: 60 * 60 * 24 } },
    );
    if (!res.ok) return null;
    const hit = (await res.json())?.results?.[0];
    if (!hit?.previewUrl) return null;
    return {
      title: hit.trackName,
      artist: hit.artistName,
      albumArt: String(hit.artworkUrl100).replace("100x100bb", "600x600bb"),
      audioSrc: hit.previewUrl,
    };
  } catch {
    return null;
  }
}

export const dynamic = "force-dynamic";

export async function GET() {
  const songs = (await Promise.all(tracks.map((t) => lookup(t.searchQuery)))).filter(
    (s): s is Song => s !== null,
  );
  return NextResponse.json(
    { songs },
    {
      headers: {
        // Cache a good list at the edge for an hour; never cache a failure.
        "Cache-Control": songs.length
          ? "public, s-maxage=3600, stale-while-revalidate=86400"
          : "no-store",
      },
    },
  );
}
