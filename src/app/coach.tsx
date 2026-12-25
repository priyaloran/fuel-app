import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Body, Button, Chip, Food3D, Glyph, Kicker, Small, Title, s, tap } from '@/components/ui';
import { aiAvailable, askCoach } from '@/lib/ai';
import { useStore } from '@/lib/store';
import { C, F } from '@/theme';

const STARTERS = ['What should I eat tonight?', 'I’m craving something sweet', 'I ate way over today', 'Eating out later, what do I order?'];

/** Chat with the AI coach. Knows your profile, targets and today's plan. */
export default function Coach() {
  const insets = useSafeAreaInsets();
  const { state, update } = useStore();
  const [ready, setReady] = useState<boolean | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    aiAvailable().then(setReady);
  }, []);

  const send = async (q: string) => {
    const msg = q.trim();
    if (!msg || busy) return;
    tap();
    setText('');
    setErr('');
    const turns = [...state.chat, { role: 'user' as const, text: msg }];
    update((st) => ({ ...st, chat: turns.slice(-40) }));
    setBusy(true);
    try {
      const reply = await askCoach(state, turns);
      update((st) => ({ ...st, chat: [...st.chat, { role: 'assistant' as const, text: reply }].slice(-40) }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setBusy(false);
      setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[s.row, { padding: 22, paddingTop: 30, paddingBottom: 8 }]}>
        <View style={{ flex: 1, gap: 4 }}>
          <Kicker>Knows your plan and today</Kicker>
          <Title style={{ fontSize: 34, lineHeight: 38 }}>Coach</Title>
        </View>
        {state.chat.length ? (
          <Pressable onPress={() => update((st) => ({ ...st, chat: [] }))} hitSlop={8} style={{ marginRight: 16 }}>
            <Small>Clear</Small>
          </Pressable>
        ) : null}
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityLabel="Close">
          <Glyph name="close" size={20} color={C.mute} />
        </Pressable>
      </View>

      {ready === false ? (
        <View style={{ padding: 22, gap: 14 }}>
          <View style={{ alignItems: 'center' }}>
            <Food3D id="sparkles" size={80} />
          </View>
          <Body style={{ textAlign: 'center' }}>The AI coach turns on once you’re signed in. Sign in under You → Account.</Body>
          <Button label="Go to Account" onPress={() => router.replace('/account')} />
        </View>
      ) : (
        <>
          <ScrollView ref={scroll} contentContainerStyle={{ padding: 22, gap: 10 }} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}>
            {!state.chat.length ? (
              <View style={{ gap: 12 }}>
                <View style={{ alignItems: 'center' }}>
                  <Food3D id="sparkles" size={80} />
                </View>
                <Body style={{ textAlign: 'center', color: C.mute }}>Ask about meals, cravings, eating out or training.</Body>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                  {STARTERS.map((q) => (
                    <Chip key={q} small label={q} onPress={() => send(q)} />
                  ))}
                </View>
              </View>
            ) : null}
            {state.chat.map((t, i) => (
              <View
                key={i}
                style={{
                  alignSelf: t.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '86%',
                  backgroundColor: t.role === 'user' ? C.accent : C.surface,
                  borderRadius: 22,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                }}>
                <Text style={{ color: t.role === 'user' ? C.onAccent : C.ink, fontFamily: F.body, fontSize: 15, lineHeight: 21 }}>{t.text}</Text>
              </View>
            ))}
            {busy ? <ActivityIndicator color={C.accent} style={{ alignSelf: 'flex-start', margin: 8 }} /> : null}
            {err ? <Small style={{ color: C.accent }}>{err}</Small> : null}
          </ScrollView>
          <View style={[s.row, { gap: 8, padding: 14, paddingBottom: Math.max(insets.bottom, 14), borderTopWidth: 1, borderTopColor: C.line }]}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Ask your coach"
              placeholderTextColor={C.mute}
              style={[s.input, { flex: 1 }]}
              onSubmitEditing={() => send(text)}
              returnKeyType="send"
            />
            <Pressable
              onPress={() => send(text)}
              accessibilityLabel="Send"
              style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', opacity: text.trim() ? 1 : 0.5 }}>
              <Glyph name="chevron" size={18} color={C.onAccent} stroke={2.6} />
            </Pressable>
          </View>
        </>
      )}
    </KeyboardAvoidingView>
  );
}
