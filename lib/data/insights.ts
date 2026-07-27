export interface VolumeDay {
  d: string;
  total: number;
  pass: number;
}
export interface ChannelScore {
  ch: string;
  score: number;
  vol: string;
}
export interface InsightsData {
  overview: {
    score: number;
    volume: VolumeDay[];
    ztpTrend: number[];
    botVsHuman: { human: number; bot: number };
    channels: ChannelScore[];
  };
}

export const INSIGHTS: InsightsData = {
  overview: {
    score: 84.2,
    volume: [
      { d: "Thu", total: 13100, pass: 10850 },
      { d: "Fri", total: 14200, pass: 11900 },
      { d: "Sat", total: 9800, pass: 8300 },
      { d: "Sun", total: 8600, pass: 7400 },
      { d: "Mon", total: 15100, pass: 12650 },
      { d: "Tue", total: 14800, pass: 12500 },
      { d: "Wed", total: 14902, pass: 12480 },
    ],
    ztpTrend: [41, 38, 44, 36, 33, 39, 37],
    botVsHuman: { human: 85.1, bot: 78.4 },
    channels: [
      { ch: "Voice", score: 83.0, vol: "68%" },
      { ch: "WhatsApp", score: 88.4, vol: "16%" },
      { ch: "SMS", score: 81.2, vol: "9%" },
      { ch: "Email", score: 86.1, vol: "7%" },
    ],
  },
};
