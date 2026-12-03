// Credits (SPEC §7.11): every music and ambience file from the audio manifest
// with its author, licence and evidence link. The audio area fills the manifest.

import { AUDIO_MANIFEST } from "../audio/manifest.gen.ts";
import { Drawer } from "../shared/ui/Drawer.tsx";

export function Credits() {
  return (
    <Drawer title="CREDITS" kind="credits">
      {AUDIO_MANIFEST.length === 0 ? (
        <p>No music or ambience files yet.</p>
      ) : (
        <ul>
          {AUDIO_MANIFEST.map((a) => (
            <li key={a.file}>
              {a.title}, {a.author}, {a.licence} (<a href={a.evidence}>source</a>)
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}
