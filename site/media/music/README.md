# Token Dance Mixtape

Three songs for the cassette on the home page. Each one plays for 24 seconds, one second per hour of a sample day. Select a tape with the arrow buttons or open the track list and jump to a lyric.

| Side | Refrain | Style | What follows the hourly token count |
| --- | --- | --- | --- |
| [A](a.mp3) | The rhythm of your AI | Pop · 120 BPM | Tambourine, shaker and handclaps |
| [B](b.mp3) | The groove of your AI | R&B · 80 BPM | Offbeat shaker and a soft rim click |
| [C](c.mp3) | The pulse of your AI | K-pop · 132 BPM | Open hats, sixteenth notes and snare fills |

The waveform, the extra percussion and changes in stereo width use the same 24 hourly values in [score.js](../../score.js). The values are examples. The player never reads data from the desktop app.

The lyrics were written for Token Dance. The vocals and backing tracks were generated locally with [ACE-Step 1.5](https://huggingface.co/ACE-Music/Ace-Step1.5) using [acestep.cpp](https://github.com/ServeurpersoCom/acestep.cpp). The final edits include percussion played with [GeneralUser GS](https://www.schristiancollins.com/generaluser) by S. Christian Collins, [TinySoundFont](https://github.com/nwhitehead/tinysoundfont-pybind) and [Pedalboard](https://github.com/spotify/pedalboard).

The site loads a stereo MP3 from the same origin when playback is requested. Each file is 48 kHz, 192 kbps and mastered to −14.5 LUFS. The models and production sessions stay outside the site.
