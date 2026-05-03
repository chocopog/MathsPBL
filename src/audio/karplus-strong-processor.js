class KarplusStrongProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'frequency', defaultValue: 440, minValue: 20, maxValue: 20000 },
      { name: 'decay', defaultValue: 0.995, minValue: 0.9, maxValue: 0.9999 },
      { name: 'cutoff', defaultValue: 8000, minValue: 20, maxValue: 20000 },
    ];
  }

  constructor() {
    super();
    this.sampleRate = sampleRate;
    this.buffer = null; // Float32Array for delay line
    this.bufPos = 0;
    this.isPlucked = false;
    this.lowpassPrev = 0;
    // Listen for pluck command from main thread
    this.port.onmessage = (event) => {
      if (event.data.type === 'pluck') {
        const freq = event.data.frequency;
        const N = Math.max(2, Math.round(this.sampleRate / freq));
        this.buffer = new Float32Array(N);
        for (let i = 0; i < N; i++) this.buffer[i] = Math.random() * 2 - 1;
        this.bufPos = 0;
        this.isPlucked = true;
        this.lowpassPrev = 0;
      }
    };
  }

  process(inputs, outputs, parameters) {
    const output = outputs[0];
    const channel = output[0];
    const freq = parameters.frequency[0];
    const decay = parameters.decay[0];
    const cutoff = parameters.cutoff[0];

    // If not plucked, output silence
    if (!this.isPlucked || !this.buffer) {
      channel.fill(0);
      return true;
    }

    // One‑pole low‑pass filter coefficient (simple smoothing)
    const rc = 1 / (2 * Math.PI * cutoff);
    const dt = 1 / this.sampleRate;
    const alpha = dt / (rc + dt);

    for (let i = 0; i < channel.length; i++) {
      const cur = this.buffer[this.bufPos];
      const nextIdx = (this.bufPos + 1) % this.buffer.length;
      const avg = (cur + this.buffer[nextIdx]) * 0.5; // Karplus‑Strong averaging
      // Apply low‑pass to shape timbre
      const filtered = this.lowpassPrev + alpha * (avg - this.lowpassPrev);
      this.lowpassPrev = filtered;
      // Apply decay factor
      const out = filtered * decay;
      // Write back into delay line
      this.buffer[this.bufPos] = out;
      channel[i] = out;
      this.bufPos = nextIdx;
    }

    // If the signal has faded to near‑silence, stop processing to save CPU
    let maxAbs = 0;
    for (let i = 0; i < channel.length; i++) {
      const v = Math.abs(channel[i]);
      if (v > maxAbs) maxAbs = v;
    }
    if (maxAbs < 1e-5) this.isPlucked = false;

    return true;
  }
}

registerProcessor('karplus-strong-processor', KarplusStrongProcessor);
