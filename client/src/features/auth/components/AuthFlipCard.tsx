
import { useLocation } from 'react-router'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { LoginForm } from './LoginForm'
import { RegisterForm } from './RegisterForm'

export function AuthFlipCard() {
  const location = useLocation()

  const isRegister = location.pathname.replace(/\/$/, '').endsWith('/register')

  useDocumentTitle(isRegister ? 'Create account' : 'Log in')

  return (
    <div className="auth-flip-card w-full">
      <div
        className={`auth-flip-card__inner grid w-full p-8 sm:p-10 ${
          isRegister ? 'is-register' : ''
        }`}
      >
        <section
          className={`auth-flip-card__face auth-flip-card__front ${
            isRegister ? 'auth-flip-card__face--hidden' : ''
          }`}
          aria-hidden={isRegister}
        >
          <LoginForm />
        </section>

        <section
          className={`auth-flip-card__face auth-flip-card__back ${
            !isRegister ? 'auth-flip-card__face--hidden' : ''
          }`}
          aria-hidden={!isRegister}
        >
          <RegisterForm />
        </section>
      </div>

      <style>{`
        .auth-flip-card {
          perspective: 1400px;
        }

        .auth-flip-card__inner {
          position: relative;
          grid-template-columns: minmax(0, 1fr);
          transform-style: preserve-3d;
          transition: transform 850ms cubic-bezier(.2, .75, .25, 1);
        }

        .auth-flip-card__inner::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-lg);
          background: var(--glass-surface);
          box-shadow: var(--elevation-card);
          -webkit-backdrop-filter: blur(var(--blur-shell));
          backdrop-filter: blur(var(--blur-shell));
          pointer-events: none;
        }

        .auth-flip-card__inner.is-register {
          transform: rotateY(180deg);
        }

        .auth-flip-card__face {
          grid-area: 1 / 1;
          min-width: 0;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }

        .auth-flip-card__front {
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .auth-flip-card__back {
          transform: rotateY(180deg);
        }

        .auth-flip-card__face--hidden {
          visibility: hidden;
          pointer-events: none;
          transition: visibility 0s linear 425ms;
        }

        @media (prefers-reduced-motion: reduce) {
          .auth-flip-card__inner {
            transition-duration: 0.01ms;
          }
        }
      `}</style>
    </div>
  )
}
