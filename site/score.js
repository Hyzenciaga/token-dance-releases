// The three scores and the waveform use the same sample days.
// Each entry is one hour of coding, in thousands of tokens.
export const tracks = [
  {
    id: 'pop', side: 'a', title: 'Rhythm', genre: 'Pop', bpm: 120,
    lyrics: [
      [0.47, 'Cold coffee on the windowsill'],
      [3.86, 'My fingers dance when the room stands still'],
      [7.81, 'The rhythm of your AI'],
      [11.95, 'Two little clicks and we come alive'],
      [15.78, 'The rhythm of your AI'],
      [19.71, 'One more line before daylight'],
      [23.8, '']
    ],
    counts: [985,720,385,140,24,0,0,42,122,276,411,180,70,344,501,678,311,225,63,446,689,1150,940,1240]
  },
  {
    id: 'rnb', side: 'b', title: 'Groove', genre: 'R&B', bpm: 80,
    lyrics: [
      [0.03, 'Two in the morning'],
      [2.92, 'We talk in lowercase'],
      [5.82, 'I leave a little room'],
      [8.54, 'You’re filling the space'],
      [11.48, 'The groove of your AI'],
      [15.18, 'So slow, so right'],
      [17.73, 'The groove of your AI'],
      [21.81, '']
    ],
    counts: [10,0,0,0,0,54,310,690,915,1260,831,520,27,275,720,656,955,582,199,93,57,112,14,0]
  },
  {
    id: 'kpop', side: 'c', title: 'Pulse', genre: 'K-pop', bpm: 132,
    lyrics: [
      [0.28, 'Click, click, light it up'],
      [2.04, 'One, two, three, turn it up'],
      [4.04, 'Pulse, pulse, the pulse of your AI'],
      [7.58, 'One, two, four, eight, watch it multiply'],
      [11.31, 'Pulse, pulse, the pulse of your AI'],
      [15.04, 'Take it up, take it up, take it sky-high'],
      [18.57, ''],
      [21.68, 'Click, click, lights out'],
      [23.7, '']
    ],
    counts: [121,39,0,0,4,64,188,401,770,1015,1630,1950,1102,1694,1820,1410,1321,925,455,1420,1230,879,258,105]
  }
];

// The arrangements are rendered ahead of time. Download only upon user input.
// A single clock drives the reels, seeking and the hourly usage readout.
export function createTapeAudio(onError) {
  const buffers = new Map();
  let context, source, selected;
  let pending = false;
  let startedAt = 0;
  let offset = 0;
  let generation = 0;

  function load(track) {
    if (!buffers.has(track)) {
      const url = new URL('./media/music/' + track.side + '.mp3?v=3', import.meta.url);
      buffers.set(track, fetch(url)
        .then(response => {
          if (!response.ok) throw new Error('Audio unavailable');
          return response.arrayBuffer();
        })
        .then(data => context.decodeAudioData(data))
        .catch(error => {
          buffers.delete(track);
          throw error;
        }));
    }
    return buffers.get(track);
  }

  function stop() {
    pending = false;
    generation++;
    if (!source) return;
    // A short fade also smooths out rapid seeks while dragging the waveform.
    const now = context.currentTime;
    source.volume.gain.setTargetAtTime(0, now, .004);
    source.node.stop(now + .024);
    source = null;
  }

  return {
    get playing() { return pending || !!source },
    get time() { return source ? Math.min(24, context.currentTime - startedAt) : offset },
    seek(position) {
      offset = Math.max(0, Math.min(position, 24));
      if (offset === 24) stop();
      else if (this.playing) this.play(selected);
    },
    pause() {
      offset = this.time;
      stop();
    },
    async play(track) {
      stop();
      selected = track;
      const request = generation;
      pending = true;
      if (offset >= 24) offset = 0;
      try {
        context ??= new AudioContext();
        const [buffer] = await Promise.all([load(track), context.resume()]);
        if (request !== generation) return;
        pending = false;
        const node = context.createBufferSource();
        const volume = context.createGain();
        const now = context.currentTime;
        node.buffer = buffer;
        volume.gain.value = 0;
        volume.gain.setTargetAtTime(1, now, .0025);
        node.connect(volume).connect(context.destination);
        node.onended = () => {
          // An outgoing fade may end after another song has started.
          node.disconnect();
          volume.disconnect();
          if (request !== generation) return;
          source = null;
          offset = 24;
        };
        startedAt = now - offset;
        node.start(0, offset, 24 - offset);
        source = { node, volume };
      } catch {
        if (request !== generation) return;
        stop();
        onError();
      }
    }
  };
}
