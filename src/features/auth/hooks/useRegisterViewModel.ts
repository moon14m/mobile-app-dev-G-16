import { useState } from 'react';
import { useAuth } from '@/store/AuthContext';
import { hasErrors } from '@/utils/validation';
import { validateRegister } from '../validation';

export const DEPARTMENTS = ['Computer Science', 'Software Engineering', 'Artificial Intelligence'];

type Field = 'name' | 'email' | 'password' | 'studentId';

export function useRegisterViewModel() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', studentId: '' });
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [errors, setErrors] = useState({ name: '', email: '', password: '', studentId: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field: Field) => (value: string) => setForm({ ...form, [field]: value });

  async function submit() {
    if (submitting) return false;
    const fieldErrors = validateRegister(form);
    setErrors(fieldErrors);
    if (hasErrors(fieldErrors)) return false;

    setSubmitting(true);
    const result = await register({ ...form, department });
    setSubmitting(false);
    setFormError(result.ok ? '' : result.error);
    return result.ok;
  }

  return { form, update, departments: DEPARTMENTS, department, setDepartment, errors, formError, submit, submitting };
}
