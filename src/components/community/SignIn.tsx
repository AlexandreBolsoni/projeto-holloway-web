import { useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import jetScene from '../../assets/cenas/aircraft3.webp';
import { auth, formatFirebaseAuthError, googleProvider } from '../../lib/firebase';
import { Link } from '../Link';
import { Hero } from '../SiteKit';
import { FieldLabel, type Notify } from './parts';
import { FORUM_PATHS } from './paths';

/** Tela de entrada: aparece no lugar do fórum enquanto a pessoa não está logada. */
export function SignIn({ onNotify }: { onNotify: Notify }) {
  const [isCreating, setIsCreating] = useState(false);
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const run = async (action: () => Promise<string>) => {
    setIsBusy(true);
    setError(null);
    try {
      onNotify(await action());
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setIsBusy(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      if (!isCreating) {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        return 'Você entrou.';
      }
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(credential.user, { displayName: nickname.trim() });
      return 'Conta criada. Boas-vindas ao fórum.';
    });
  };

  const handleGoogle = () => {
    void run(async () => {
      await signInWithPopup(auth, googleProvider);
      return 'Você entrou.';
    });
  };

  const title = isCreating ? 'Criar conta' : 'Entrar';

  return (
    <Hero page="forum" sceneSrc={jetScene}>
      <h1 className="title text-[clamp(56px,6.4vw,92px)] leading-[0.94]">{title}</h1>
      <p className="max-w-[420px] text-[17px] leading-[1.55] text-pretty text-muted">
        Com uma conta você relata bugs, manda ideias e envia imagens das suas partidas.
      </p>

      <form onSubmit={handleSubmit} className="flex w-full max-w-[420px] flex-col gap-[22px]">
        {isCreating && (
          <div>
            <FieldLabel htmlFor="conta-apelido">Apelido</FieldLabel>
            <input
              id="conta-apelido"
              type="text"
              required
              minLength={2}
              maxLength={32}
              autoComplete="nickname"
              placeholder="Como você quer aparecer"
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              className="field"
            />
          </div>
        )}
        <div>
          <FieldLabel htmlFor="conta-email">E-mail</FieldLabel>
          <input
            id="conta-email"
            type="email"
            required
            autoComplete="email"
            placeholder="seu@email.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="field"
          />
        </div>
        <div>
          <FieldLabel htmlFor="conta-senha">Senha</FieldLabel>
          <input
            id="conta-senha"
            type="password"
            required
            minLength={6}
            autoComplete={isCreating ? 'new-password' : 'current-password'}
            placeholder="Mínimo de 6 caracteres"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="field"
          />
        </div>

        {error && (
          <p role="alert" className="text-base text-[#ffb4a8]">
            {error}
          </p>
        )}

        <button type="submit" disabled={isBusy} className="button w-full justify-center">
          {isBusy ? 'Aguarde' : title}
        </button>

        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1">
          <button type="button" disabled={isBusy} onClick={handleGoogle} className="text-link">
            Continuar com Google
          </button>
          <button
            type="button"
            onClick={() => {
              setIsCreating((current) => !current);
              setError(null);
            }}
            className="text-link"
          >
            {isCreating ? 'Já tenho conta' : 'Criar conta'}
          </button>
        </div>
      </form>

      <Link to={FORUM_PATHS.images} className="text-link">
        Ver imagens do jogo sem entrar
      </Link>
    </Hero>
  );
}

export default SignIn;
