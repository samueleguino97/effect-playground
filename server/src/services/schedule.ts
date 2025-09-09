import { Effect } from "effect";
export class ScheduleService extends Effect.Service<ScheduleService>()(
  "@pronto/ScheduleService",
  {
    effect: Effect.gen(function* () {
      return {
        getEmployeeSchedule: () => {},
      };
    }),
    dependencies: [],
  },
) {}
