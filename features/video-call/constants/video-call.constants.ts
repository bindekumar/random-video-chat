export const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    {
      urls: "stun:stun.l.google.com:19302",
    },
    {
      urls: "stun:stun1.l.google.com:19302",
    },
    {
      urls: "stun:stun2.l.google.com:19302",
    },
  ],
};

export const VIDEO_SOCKET_EVENTS = {
  OFFER: "video-offer",
  ANSWER: "video-answer",
  ICE_CANDIDATE: "ice-candidate",
  CALL_ENDED: "video-call-ended",
} as const;

export const VIDEO_DEFAULTS = {
  WIDTH: 640,
  HEIGHT: 480,
  FRAME_RATE: 30,
  GENDER: "any",
  CHAT_TYPE: "video",
} as const;