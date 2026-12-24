'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, Container, Input } from '@lmcm/ui';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      // Le proxy relatif transfère le cookie HttpOnly ; aucun JWT n'est stocké
      // dans localStorage ou dans le code du navigateur.
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        setError(payload.error?.message ?? 'Connexion impossible');
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Le serveur est momentanément indisponible');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <Container className="flex justify-center py-16">
        <Card className="w-full max-w-md">
          <h1 className="text-2xl font-bold">Connexion</h1>
          <p className="mt-2 text-sm text-brand-sand-600">Espace administrateur sécurisé</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <Input label="E-mail" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            <Input
              label="Mot de passe"
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" fullWidth disabled={loading}>
              {loading ? 'Connexion…' : 'Se connecter'}
            </Button>
          </form>
        </Card>
      </Container>
    </main>
  );
}
