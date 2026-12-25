import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { Body, Button, Card, Glyph, H2, Kicker, Small, Title, s } from '@/components/ui';
import { useStore } from '@/lib/store';
import { cloudReady, supabase } from '@/lib/supabase';
import { push, resetSync } from '@/lib/sync';
import { C } from '@/theme';

/** Sign in so your data is backed up and the AI coach can work. */
export default function Account() {
  const { state } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase?.auth.getUser().then(({ data }) => setUser(data.user?.email ?? null));
  }, []);

  const go = async (mode: 'in' | 'up') => {
    if (!supabase) return;
    setBusy(true);
    setMsg('');
    await resetSync();
    const res =
      mode === 'in'
        ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
        : await supabase.auth.signUp({ email: email.trim(), password });
    setBusy(false);
    if (res.error) return setMsg(res.error.message);
    if (!res.data.session) return setMsg('Check your email to confirm, then sign in here.');
    setUser(res.data.user?.email ?? email);
    setMsg('Signed in. Your data is backed up from now on.');
  };

  const backupNow = async () => {
    setBusy(true);
    const ok = await push(state).catch(() => false);
    setBusy(false);
    setMsg(ok ? 'Backed up just now.' : 'Backup failed. Check your connection.');
  };

  const signOut = async () => {
    await supabase?.auth.signOut();
    setUser(null);
    setMsg('Signed out. Your data stays on this phone.');
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 22, paddingTop: 30, gap: 18, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
      <View style={[s.row, { alignItems: 'flex-start' }]}>
        <View style={{ flex: 1, gap: 6 }}>
          <Kicker>Backup and AI</Kicker>
          <Title style={{ fontSize: 34, lineHeight: 38 }}>Account</Title>
        </View>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityLabel="Close">
          <Glyph name="close" size={20} color={C.mute} />
        </Pressable>
      </View>

      {!cloudReady ? (
        <Card style={{ gap: 8 }}>
          <H2>Not connected yet</H2>
          <Body style={{ fontSize: 14 }}>
            Once your Supabase project is added to the app, you can sign in here. Then everything is backed up and the AI coach turns on. Until then the app works fully on this phone.
          </Body>
        </Card>
      ) : user ? (
        <Card style={{ gap: 12 }}>
          <Kicker>Signed in</Kicker>
          <H2>{user}</H2>
          <Small>Changes back up automatically a few seconds after you make them.</Small>
          <Button label="Back up now" onPress={backupNow} />
          <Button label="Sign out" kind="ghost" onPress={signOut} />
        </Card>
      ) : (
        <Card style={{ gap: 12 }}>
          <H2>Sign in</H2>
          <TextInput value={email} onChangeText={setEmail} placeholder="Email" placeholderTextColor={C.mute} autoCapitalize="none" keyboardType="email-address" style={s.input} />
          <TextInput value={password} onChangeText={setPassword} placeholder="Password" placeholderTextColor={C.mute} secureTextEntry style={s.input} />
          <Button label={busy ? 'One sec…' : 'Sign in'} onPress={() => go('in')} />
          <Button label="Create account" kind="ghost" onPress={() => go('up')} />
          <Small>Signing in on a new phone brings back all your data.</Small>
        </Card>
      )}
      {msg ? <Body style={{ textAlign: 'center', color: C.accent }}>{msg}</Body> : null}
    </ScrollView>
  );
}
