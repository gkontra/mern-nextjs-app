import 'server-only';
import { Schema, model, models } from 'mongoose';

const attemptSchema = new Schema({
  items: [{ questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true } }],
});

const createAttemptModel = () => model('Attempt', attemptSchema);

export const Attempt =
  (models.Attempt as ReturnType<typeof createAttemptModel> | undefined) ?? createAttemptModel();
