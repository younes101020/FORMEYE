import { EXERCISES, type ExerciseId } from '../lib/exercises/definitions'

type Props = {
  selected: ExerciseId
  onChange: (exercise: ExerciseId) => void
  disabled?: boolean
}

export function ExerciseSelector({ selected, onChange, disabled }: Props) {
  return (
    <section aria-labelledby="exercise-heading">
      <p id="exercise-heading" className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-200/70">
        Exercise
      </p>
      <div className="flex gap-2">
        {EXERCISES.map((exercise) => (
          <button
            key={exercise.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(exercise.id)}
            aria-pressed={selected === exercise.id}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
              selected === exercise.id
                ? 'border-emerald-300 bg-emerald-300 text-[#101613]'
                : 'border-white/12 bg-white/5 text-white/65'
            } disabled:opacity-50`}
          >
            {exercise.name}
          </button>
        ))}
      </div>
    </section>
  )
}
