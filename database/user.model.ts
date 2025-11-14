import { Schema, model, models, Document } from "mongoose";

export interface IUser extends Document {
  _id: string; // Clerk user ID (used as MongoDB _id)
  email?: string;
  name?: string;
  imageUrl?: string;
  bio?: string;
  createdAt: Date;
  updatedAt: Date;
  __v?: number; // Mongoose version key
}

const UserSchema = new Schema<IUser>(
  {
    // Clerk's user.id is used as the primary key
    _id: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      trim: true,
    },
    name: {
      type: String,
      trim: true,
    },
    imageUrl: {
      type: String,
      trim: true,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 300,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
    _id: false, // don't auto-generate ObjectId; use Clerk ID as _id
  }
);

const User = models.User || model<IUser>("User", UserSchema);

export default User;
