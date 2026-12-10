import type { ChangeEvent } from 'react';

type InputProps = {
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
};


export const Input = ({ value, onChange }: InputProps) => (
  <input
    className="w-100 rounded-md mr-10 border border-white"
    type="text"
    value={value}
    onChange={onChange}
  />
);