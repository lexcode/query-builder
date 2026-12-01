import "./ToggleGroup.css";

interface ToggleGroupProps<T extends string> {
  name: string;
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}

export function ToggleGroup<T extends string>({
  name,
  label,
  options,
  value,
  onChange,
}: ToggleGroupProps<T>) {
  const labelId = `${name}-label`;

  return (
    <div
      className="qb-toggle-group"
      role="group"
      aria-labelledby={labelId}
    >
      <span className="qb-toggle-group__label" id={labelId}>
        {label}
      </span>
      <div className="qb-toggle-group__track">
        {options.map((option) => (
          <label key={option} className="qb-toggle-group__option">
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

