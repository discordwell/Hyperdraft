// Credits (SPEC §7.11): every music and ambience file from the audio manifest
// with its author, licence and evidence link. The audio area fills the manifest.

import { AUDIO_MANIFEST } from "../audio/manifest.gen.ts";
import { Drawer } from "../shared/ui/Drawer.tsx";
import { skin } from "../shared/theme/skin.ts";

export function Credits() {
  return (
    <Drawer title="CREDITS" kind="credits">
      <div className="col" style={{ gap: 14, marginTop: 8 }}>
        <p className="serif" style={{ margin: 0 }}>
          {skin.title.brand}: {skin.title.name}. Fonts: League Gothic, Source Serif 4, Courier Prime and Kalam, under the SIL Open Font License. The sound effects are made in the browser.
        </p>
        <h3>MUSIC AND AMBIENCE</h3>
        {AUDIO_MANIFEST.length === 0 ? (
          <p className="serif" style={{ margin: 0 }}>
            No music or ambience files yet.
          </p>
        ) : (
          <ul className="serif" style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 6 }}>
            {AUDIO_MANIFEST.map((a) => (
              <li key={a.file}>
                <b>{a.title}</b>, {a.author}. {a.licence}.{" "}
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
