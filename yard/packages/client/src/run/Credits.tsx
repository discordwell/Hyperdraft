// Credits (SPEC §7.11): every music and ambience file from the audio manifest
// with its author, licence and evidence link. The audio area fills the manifest.

import type { BedId } from "../audio/files.ts";
import { AUDIO_MANIFEST } from "../audio/manifest.gen.ts";
import { Drawer } from "../shared/ui/Drawer.tsx";
import { skin } from "../shared/theme/skin.ts";

/** A recording's own file name says nothing to a reader: these two are called by what is heard on them. */
const NAMED: Partial<Readonly<Record<BedId, string>>> = { bar: "Bar Without Music", "room-tone": "Room Tone" };

export function Credits() {
  return (
    <Drawer title="CREDITS" kind="credits">
      <div className="col" style={{ gap: 14, marginTop: 8 }}>
        <p className="serif" style={{ margin: 0 }}>
          {skin.title.brand}: {skin.title.name}. Fonts: League Gothic, Source Serif 4, Courier Prime and Kalam, under the SIL Open Font License. The sound effects are made in the browser.
        </p>
        {/* No heading and no line while there is no music (the words table, 2026-12-09: the state of the build). */}
        {AUDIO_MANIFEST.length > 0 && (
          <ul className="serif" style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 6 }}>
            {AUDIO_MANIFEST.map((a) => (
              <li key={a.file}>
                <b>{NAMED[a.id] ?? a.title}</b>, {a.author}. {a.licence}.{" "}
                <a href={a.evidence} target="_blank" rel="noreferrer" style={{ color: "inherit" }}>
                  Source
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Drawer>
  );
}
