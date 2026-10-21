export interface GuestDocument {
  _id: string;
  sessionTokenHash: string;
  createdAt: Date;
  expiresAt: Date;
}
