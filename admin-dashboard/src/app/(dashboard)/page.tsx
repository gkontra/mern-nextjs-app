import type { Metadata } from 'next';
import { MODULE_ID } from '@mearn/shared/module';
import { ANSWER_COUNT, QUESTION_MESSAGES } from '@mearn/shared/question';
import { QUIZ_MESSAGES, TIME_LIMITS_SEC } from '@mearn/shared/quiz';
import PageHeader from '@/components/layout/PageHeader';
import RuleCard from '@/components/overview/RuleCard';

export const metadata: Metadata = {
  title: 'Übersicht',
};

const SECONDS_PER_MINUTE = 60;

export default function OverviewPage() {
  return (
    <>
      <PageHeader title="Übersicht" />
      <div className="page-body">
        <div className="container-xl">
          <div className="row row-cards">
            <div className="col-12 col-md-6 col-lg-4">
              <RuleCard
                title="Modul-IDs"
                value={`${MODULE_ID.min}–${MODULE_ID.max}`}
                source="@mearn/shared/module · MODULE_ID"
              />
            </div>
            <div className="col-12 col-md-6 col-lg-4">
              <RuleCard
                title="Antworten je Frage"
                value={`${ANSWER_COUNT.min}–${ANSWER_COUNT.max}`}
                message={QUESTION_MESSAGES.answers()}
                source="@mearn/shared/question · ANSWER_COUNT"
              />
            </div>
            <div className="col-12 col-md-6 col-lg-4">
              <RuleCard
                title="Zeitlimits"
                value={TIME_LIMITS_SEC.map((sec) => `${sec / SECONDS_PER_MINUTE} min`).join(' · ')}
                message={QUIZ_MESSAGES.timeLimit()}
                source="@mearn/shared/quiz · TIME_LIMITS_SEC"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
