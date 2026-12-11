export type ExampleQuestion = {
  kind: string;
  question: string;
};

export const EXAMPLE_QUESTIONS: ExampleQuestion[] = [
  { kind: "Look up", question: "What is the memory bandwidth of the Jetson Orin Nano 8GB, and does Super mode change it?" },
  { kind: "Compare", question: "Compare the Jetson Orin NX 16GB and the Jetson AGX Orin 32GB on AI performance, power and size." },
  { kind: "Filter", question: "I need a fanless system that works at -20 °C and has at least 2 PoE ports. Which ones qualify?" },
  { kind: "Recommend", question: "We're building a camera system mounted on trains, with 4 cameras and 5G. What do you recommend?" },
  { kind: "Not in catalog", question: "What's the price and lead time for the Jetson AGX Thor T5000?" },
  { kind: "Data check", question: "Which is faster, the Neousys NRU-120S or the Jetson AGX Xavier 32GB?" },
];
