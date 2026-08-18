const HEX = '0123456789abcdef';

export function generateHexKey(length = 32) {
  let key = '';
  for (let i = 0; i < length; i += 1) {
    key += HEX[Math.floor(Math.random() * 16)];
  }
  return key;
}

export const KYBER_STEPS = [
  { id: 'lattice', label: 'Generating Kyber-768 lattice keypair' },
  { id: 'encapsulate', label: 'Encapsulating shared secret (ML-KEM)' },
  { id: 'decapsulate', label: 'Decapsulating on receiver node' },
  { id: 'verify', label: 'Verifying post-quantum shared secret' },
];

export const SECURITY_LEVELS = {
  1: {
    label: 'Level 1',
    title: 'Standard Email',
    description: 'No quantum encryption — TLS transport only',
    cipher: 'Plaintext / TLS',
    color: 'gray',
  },
  2: {
    label: 'Level 2',
    title: 'Quantum AES-256',
    description: 'BB84 quantum key seeds AES-256 encryption',
    cipher: 'AES-256-GCM + QKD',
    color: 'blue',
  },
  3: {
    label: 'Level 3',
    title: 'One-Time Pad',
    description: 'Perfect secrecy via XOR with quantum key',
    cipher: 'OTP (XOR) + QKD',
    color: 'purple',
  },
};

export const BB84_PHASES = ['IDLE', 'POLARIZE', 'SIFT', 'RECONCILE', 'SECURE'];

export function simulateBB84Entropy() {
  return (0.992 + Math.random() * 0.007).toFixed(3);
}

export async function runKyberExchange(onStep, onComplete) {
  for (let i = 0; i < KYBER_STEPS.length; i += 1) {
    onStep(i);
    await new Promise((resolve) => setTimeout(resolve, 700 + Math.random() * 400));
  }
  const sharedSecret = generateHexKey(64);
  onComplete(sharedSecret);
  return sharedSecret;
}
