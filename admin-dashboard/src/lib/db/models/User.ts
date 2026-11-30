import 'server-only';
import { userFields } from '@mearn/shared/user';
import { Schema, model, models } from 'mongoose';

const userSchema = new Schema(userFields(), { timestamps: true });

const createUserModel = () => model('User', userSchema);

export const User = (models.User as ReturnType<typeof createUserModel> | undefined) ?? createUserModel();
