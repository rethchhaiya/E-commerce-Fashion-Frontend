import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import { useAuth } from '../context/auth-context'
import { getApiErrorMessage } from '../lib/api-error'

const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

type LoginForm = z.infer<typeof loginSchema>

const labelClass = 'mb-2 block text-[11px] font-medium tracking-[1px] text-[#494744] uppercase'
const inputClass = 'w-full border border-[#d7d4cf] bg-white px-4 py-3 text-sm text-[#111] outline-none transition-colors placeholder:text-[#a39f99] focus:border-[#111]'
const errorClass = 'mt-1.5 text-[11px] text-[#d62828]'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [formError, setFormError] = useState<string | null>(null)
  const from = (location.state as { from?: unknown } | null)?.from
  const redirectTo = typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/'
  const registerState = redirectTo === '/' ? undefined : { from: redirectTo }

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })

  const mutation = useMutation({
    mutationFn: (values: LoginForm) => login(values.email, values.password),
    onSuccess: (customer) => navigate(customer.role === 'ADMIN' ? '/admin' : '/', { replace: true }),
    onError: (error) => setFormError(getApiErrorMessage(error, 'Unable to sign in. Please try again.')),
  })

  const onSubmit = handleSubmit((values) => {
    setFormError(null)
    mutation.mutate(values)
  })

  return (
    <main className="mx-auto w-[min(100%-72px,1320px)] max-[720px]:w-[min(100%-36px,560px)]">

      <section className="flex justify-center py-20 max-[720px]:py-12">
        <div className="w-full max-w-md">
          <p className="mb-3 text-[9px] tracking-[1.7px] text-[#77736d]">WELCOME BACK</p>
          <h1 className="mb-3 font-serif text-[38px] leading-[1.1] font-normal -tracking-[.8px] max-[720px]:text-[32px]">Sign in</h1>
          <p className="mb-8 text-[13px] text-[#67645f]">Sign in to manage your orders, addresses, and bag.</p>

          <form className="space-y-5" onSubmit={onSubmit} noValidate>
            {formError && (
              <p role="alert" className="border border-[#d62828] bg-[#fff5f5] px-4 py-3 text-[12px] text-[#b21e1e]">
                {formError}
              </p>
            )}

            <div>
              <label className={labelClass} htmlFor="email">Email</label>
              <input
                className={inputClass}
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                {...register('email')}
              />
              {errors.email && <p className={errorClass}>{errors.email.message}</p>}
            </div>

            <div>
              <label className={labelClass} htmlFor="password">Password</label>
              <input
                className={inputClass}
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Your password"
                aria-invalid={Boolean(errors.password)}
                {...register('password')}
              />
              {errors.password && <p className={errorClass}>{errors.password.message}</p>}
            </div>

            <button
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center border border-[#111] bg-[#111] px-5.5 text-[11px] font-medium tracking-[1px] text-white transition-colors hover:bg-white hover:text-[#111] disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-[12px] text-[#67645f]">
            New to Fashion?{' '}
            <Link className="border-b border-[#111] text-[#111]" state={registerState} to="/register">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  )
}
