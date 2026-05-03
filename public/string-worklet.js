class StringWorkletProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.N = 100;
    this.u = new Float32Array(this.N);
    this.u_prev = new Float32Array(this.N);
    this.u_next = new Float32Array(this.N);
    
    this.tension = 100;
    this.density = 0.01;
    this.damping = 0.99998;
    this.pickupIndex = Math.floor(this.N * 0.2);
    this.frameCounter = 0;
    
    this.port.onmessage = (event) => {
      const data = event.data;
      if (data.type === 'init') {
        this.tension = data.tension || 100;
        this.density = data.density || 0.01;
        this.damping = data.damping || 0.99998;
      } else if (data.type === 'pluck') {
        const pluckIndex = Math.max(1, Math.min(this.N - 2, Math.floor(data.pluckRatio * (this.N - 1))));
        const amplitude = data.amplitude;
        for (let i = 1; i < this.N - 1; i++) {
          const dist = Math.abs(i - pluckIndex);
          const val = amplitude * Math.exp(-(dist * dist) / 5.0);
          this.u[i] += val;
          this.u_prev[i] += val;
        }
      }
    };
  }
  
  process(inputs, outputs, parameters) {
    const output = outputs[0];
    const channel = output[0];
    if (!channel) return true;
    
    const numFrames = channel.length;
    
    // globalThis.sampleRate is available in AudioWorkletGlobalScope
    const fs = globalThis.sampleRate || 44100; 
    const dx = 1.0 / (this.N - 1);
    const dt = 1.0 / fs;
    
    // Map tension/density to a stable audio frequency
    const frequency = Math.max(50, Math.sqrt(this.tension / this.density) * 2);
    const v_audio = frequency * 2.0; 
    
    let C = v_audio * (dt / dx);
    if (C > 0.99) C = 0.99; // Strict stability condition
    const C2 = C * C;
    
    for (let t = 0; t < numFrames; t++) {
      for (let i = 1; i < this.N - 1; i++) {
        this.u_next[i] = (2 * this.u[i] - this.u_prev[i] + C2 * (this.u[i + 1] - 2 * this.u[i] + this.u[i - 1])) * this.damping;
      }
      
      // Output the pickup location for the speakers
      // We scale it down significantly because the visual amplitude might be 100+ pixels
      channel[t] = this.u[this.pickupIndex] * 0.005;
      
      for (let i = 1; i < this.N - 1; i++) {
        this.u_prev[i] = this.u[i];
        this.u[i] = this.u_next[i];
      }
      
      this.frameCounter++;
      // Post visual state to main thread at approx 60Hz
      // 44100 / 60 ≈ 735 frames
      if (this.frameCounter >= 735) {
        this.frameCounter = 0;
        this.port.postMessage({ type: 'state', u: Array.from(this.u) });
      }
    }
    
    return true; // Keep processor alive
  }
}

registerProcessor('string-worklet', StringWorkletProcessor);
