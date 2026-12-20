
export interface AdminActivityStats {
  activeMembers: number;
  activeSessions: number;
  inQueue: number;
  totalMembers: number;
  onlineRegisteredUsers: number;
  waitingGuests: number;
  waitingRegisteredUsers: number;
  videoQueue: number;
  textQueue: number;
  updatedAt: string;
}

export interface AdminActivityUser {
  userId: string;
  username: string;
  socketId: string;
  userType: "Guest" | "Registered";
}

export interface AdminWaitingUser extends AdminActivityUser {
  chatMode: "text" | "video";
}

export interface AdminActivityResponse {
  success: boolean;
  stats: AdminActivityStats;
  registeredUsers: AdminActivityUser[];
  waitingUsers: AdminWaitingUser[];
  message?: string;
}
