import { useState } from 'react';
import { Alert, Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { maneuverIds, maneuverReferences, maneuvers, type Maneuver } from '@/lib/maneuvers';
import previews from '@/lib/maneuver-previews.json';

type Props = {
  connected: boolean;
  testing: boolean;
  onTestingChange: (enabled: boolean) => Promise<void>;
  onSend: (id: Maneuver) => Promise<void>;
};

export function ManeuverCatalogPanel({ connected, testing, onTestingChange, onSend }: Props) {
  const colors = useColors();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const imageMap: Record<string, string> = previews;
  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    try { await action(); setStatus(success); }
    catch (error) { setStatus(error instanceof Error ? error.message : 'Falha ao enviar teste.'); }
    finally { setBusy(false); }
  };
  const send = (id: Maneuver) => {
    const action = () => void run(() => onSend(id), `Teste enviado: ${maneuvers[id].label}. Confira a ESP32.`);
    if (maneuvers[id].confirmation) {
      Alert.alert(
        'Confirmar símbolo para este teste?',
        `${maneuvers[id].label}: confira a prévia da fonte. Esta associação ainda precisa da sua confirmação visual. O teste não ativa reconhecimento automático.`,
        [{ text: 'Cancelar', style: 'cancel' }, { text: 'Confirmar e testar', onPress: action }],
      );
    } else action();
  };
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} testID="maneuver-catalog-open">
        <Text style={[styles.title, { color: colors.foreground }]}>Ícones da ESP32 · {maneuverIds.length} tipos</Text>
        <Text style={[styles.detail, { color: colors.mutedForeground }]}>Ver símbolos da fonte, referências e testes de bancada</Text>
      </Pressable>
      {open && (
        <View style={styles.list}>
          <Text style={[styles.detail, { color: colors.mutedForeground }]}>
            Use somente estacionado. O modo de teste pausa o envio automático de manobras do Maps.
            Atualize também o firmware: versões antigas só conhecem seis tipos.
            Símbolo disponível não significa imagem do Maps já reconhecida.
          </Text>
          <Pressable
            disabled={busy || (!testing && !connected)}
            accessibilityRole="button"
            onPress={() => void run(() => onTestingChange(!testing), testing ? 'Teste encerrado; orientação real restaurada ou tela de espera enviada.' : 'Modo de teste ativo.')}
            style={[styles.button, { backgroundColor: colors.accent, opacity: busy || !connected ? 0.5 : 1 }]}
            testID="maneuver-test-toggle"
          >
            <Text style={[styles.buttonText, { color: colors.accentForeground }]}>{testing ? 'Encerrar teste e voltar ao Maps' : 'Ativar teste de bancada'}</Text>
          </Pressable>
          {!connected && <Text style={[styles.detail, { color: colors.mutedForeground }]}>Conecte a ESP32 para enviar testes.</Text>}
          <Text accessibilityLiveRegion="polite" style={[styles.detail, { color: colors.foreground }]}>{status}</Text>
          {maneuverIds.map(id => (
            <View key={id} style={[styles.row, { borderColor: colors.border }]}>
              {imageMap[id]
                ? <Image accessibilityLabel={`Ícone da fonte: ${maneuvers[id].label}`} source={{ uri: imageMap[id] }} style={styles.image} />
                : <Text style={[styles.noIcon, { color: colors.mutedForeground }]}>Texto</Text>}
              <View style={styles.copy}>
                <Text style={[styles.name, { color: colors.foreground }]}>{maneuvers[id].label}</Text>
                <Text style={[styles.detail, { color: colors.mutedForeground }]}>
                  {maneuvers[id].confirmation ? 'Associação a confirmar' : !imageMap[id] ? 'Falta ícone adequado na fonte' : 'Símbolo disponível no firmware'}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  disabled={busy || !testing || !connected}
                  onPress={() => send(id)}
                  testID={`maneuver-test-${id}`}
                  style={[styles.button, { backgroundColor: colors.secondary, opacity: busy || !testing || !connected ? 0.45 : 1 }]}
                >
                  <Text style={[styles.buttonText, { color: colors.foreground }]}>Enviar teste</Text>
                </Pressable>
              </View>
            </View>
          ))}
          <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(maneuverReferences.feed).catch(error => setStatus(String(error)))}>
            <Text style={[styles.name, { color: colors.primary }]}>Documentação oficial do Google</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 16, padding: 14, marginTop: 10 },
  title: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  detail: { fontSize: 11, lineHeight: 16, fontFamily: 'Inter_400Regular' },
  list: { gap: 12, marginTop: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, paddingTop: 12 },
  image: { width: 64, height: 64 },
  noIcon: { width: 64, textAlign: 'center', fontSize: 11 },
  copy: { flex: 1, gap: 3 },
  name: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  button: { padding: 10, borderRadius: 10, alignItems: 'center', minHeight: 40, justifyContent: 'center' },
  buttonText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
});
