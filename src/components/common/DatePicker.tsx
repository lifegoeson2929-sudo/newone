interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
}

export function DatePicker({ value, onChange, className = '', placeholder }: DatePickerProps) {
  return (
    <input
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`input ${className}`}
      placeholder={placeholder}
      style={{ colorScheme: 'dark' }}
    />
  );
}
