import { useState } from 'react';
import { useAuth } from '@/store/AuthContext';
import { hasErrors } from '@/utils/validation';
import { validateSignIn } from '../validation';

export function useSignInViewModel() {
  const { signIn, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    if (submitting) return false;
    const fieldErrors = validateSignIn(email, password);
    setErrors(fieldErrors);
    if (hasErrors(fieldErrors)) return false;

    setSubmitting(true);
    const result = await signIn(email, password);
    setSubmitting(false);
    setFormError(result.ok ? '' : result.error);
    return result.ok;
  }

  return { loading, error, email, setEmail, password, setPassword, errors, formError, submit, submitting };
}
