import { Feather } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { BeeLineAndroid, type ArrowCapture, type ArrowCaptureLabel } from '@/modules/beeline-android';

const labels: { value: ArrowCaptureLabel; title: string }[] = [
  { value: 'straight', title: 'Frente' },
  { value: 'slight_left', title: 'Leve à esquerda' },
  { value: 'left', title: 'Esquerda' },
  { value: 'slight_right', title: 'Leve à direita' },
  { value: 'right', title: 'Direita' },
  { value: 'uturn', title: 'Retorno' },
  { value: 'roundabout', title: 'Rotatória' },
  { value: 'unknown', title: 'Desconhecida' },
];

const emptyCapture: ArrowCapture = { active: false, samples: [] };
const formatDate = (value?: number) =>
  value ? new Date(value).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : '—';

export function ArrowCapturePanel() {
  const colors = useColors();
  const [visible, setVisible] = useState(false);
  const [capture, setCapture] = useState<ArrowCapture>(emptyCapture);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const refresh = async () => {
    if (!BeeLineAndroid.available) return;
    try {
      setCapture(await BeeLineAndroid.getArrowCapture());
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível ler a coleta.');
    }
  };

  useEffect(() => {
    if (!visible) return;
    void refresh();
    const timer = setInterval(() => void refresh(), 5000);
    return () => clearInterval(timer);
  }, [visible]);

  const run = async (action: () => Promise<ArrowCapture>) => {
    setBusy(true);
    setError('');
    try {
      setCapture(await action());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível concluir a ação.');
    } finally {
      setBusy(false);
    }
  };

  const labelSample = (id: string, label: ArrowCaptureLabel) =>
    void run(() => BeeLineAndroid.labelArrowCaptureSample(id, label));

  const confirmDelete = () => Alert.alert(
    'Apagar coleta?',
    'As imagens, horários e rótulos salvos neste telefone serão excluídos.',
    [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Apagar', style: 'destructive', onPress: () => {
        setBusy(true);
        void BeeLineAndroid.clearArrowCapture().then(() => setCapture(emptyCapture))
          .catch(cause => setError(cause instanceof Error ? cause.message : 'Não foi possível apagar a coleta.'))
          .finally(() => setBusy(false));
      } },
    ],
  );

  const exportCapture = () => {
    if (!capture.samples.length) return;
    void BeeLineAndroid.shareArrowCapture()
      .catch(cause => setError(cause instanceof Error ? cause.message : 'Não foi possível compartilhar a coleta.'));
  };

  const canStart = !busy && !capture.active && capture.samples.length === 0;

  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={() => setVisible(true)}
        style={({ pressed }) => [
          styles.entry, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.75 : 1 },
        ]}
        testID="arrow-capture-open"
      >
        <View style={[styles.icon, { backgroundColor: colors.accent }]}>
          <Feather name="navigation" size={17} color={colors.accentForeground} />
        </View>
        <View style={styles.entryCopy}>
          <Text style={[styles.title, { color: colors.foreground }]}>Coletar setas do Maps</Text>
          <Text style={[styles.detail, { color: colors.mutedForeground }]}>
            {capture.active ? `${capture.samples.length} desenhos · coleta ativa` : 'Registrar desenhos para rotular depois'}
          </Text>
        </View>
        <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
      </Pressable>

      <Modal visible={visible} animationType="slide" onRequestClose={() => setVisible(false)}>
        <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
          <View style={styles.header}>
            <View style={styles.headerCopy}>
              <Text style={[styles.headerTitle, { color: colors.foreground }]}>Coleta de manobras</Text>
              <Text style={[styles.detail, { color: colors.mutedForeground }]}>Imagens do Maps para rotular após estacionar</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Fechar" onPress={() => setVisible(false)} hitSlop={12}>
              <Feather name="x" size={23} color={colors.foreground} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.detail, { color: colors.foreground }]}>
                A coleta fica neste telefone por até 14 dias. Guarda imagens, horários e texto da notificação, que pode incluir nomes de ruas ou destinos. Só registra quando o Maps atualiza uma notificação; uma seta já exibida ao iniciar talvez não gere nova amostra. Nada é enviado automaticamente. Pare a coleta e rotule as amostras somente quando estiver estacionado.
              </Text>
              {capture.startedAt ? (
                <Text style={[styles.detail, { color: colors.mutedForeground, marginTop: 9 }]}>
                  Início: {formatDate(capture.startedAt)} · expira: {formatDate(capture.expiresAt)}
                </Text>
              ) : null}
              <Text style={[styles.detail, { color: colors.mutedForeground, marginTop: 5 }]}>
                {capture.active
                  ? `Gravando até ${formatDate(capture.expiresAt)}. ${capture.samples.length} desenhos distintos coletados.`
                  : `${capture.samples.length} desenhos salvos${capture.limitReached ? ' · limite atingido, coleta pausada' : ''}.`}
              </Text>
              {canStart ? (
                <Pressable
                  accessibilityRole="button"
                  disabled={!BeeLineAndroid.available}
                  onPress={() => void run(() => BeeLineAndroid.startArrowCapture())}
                  style={[styles.action, { backgroundColor: colors.accent, opacity: BeeLineAndroid.available ? 1 : 0.5 }]}
                  testID="arrow-capture-start"
                >
                  <Text style={[styles.actionText, { color: colors.accentForeground }]}>Iniciar coleta por 14 dias</Text>
                </Pressable>
              ) : capture.active ? (
                <Pressable
                  accessibilityRole="button"
                  disabled={busy}
                  onPress={() => void run(() => BeeLineAndroid.stopArrowCapture())}
                  style={[styles.action, { backgroundColor: colors.secondary }]}
                  testID="arrow-capture-stop"
                >
                  <Text style={[styles.actionText, { color: colors.foreground }]}>Parar e revisar amostras</Text>
                </Pressable>
              ) : null}
              {error ? <Text accessibilityRole="alert" style={[styles.error, { color: colors.destructive }]}>{error}</Text> : null}
            </View>

            {capture.samples.map(sample => (
              <View key={sample.id} style={[styles.sample, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.sampleTop}>
                  <Image source={{ uri: sample.imageUri }} style={[styles.sampleImage, { backgroundColor: colors.secondary }]} />
                  <View style={styles.sampleCopy}>
                    <Text style={[styles.sampleDate, { color: colors.foreground }]}>{formatDate(sample.firstSeen)}</Text>
                    <Text style={[styles.detail, { color: colors.mutedForeground }]}>
                      Visto {sample.count}×{sample.lastSeen !== sample.firstSeen ? ` · último ${formatDate(sample.lastSeen)}` : ''}
                    </Text>
                    {sample.maneuver ? (
                      <Text style={[styles.detail, { color: colors.primary, marginTop: 3 }]}>
                        Reconhecimento atual: {labels.find(item => item.value === sample.maneuver)?.title}
                      </Text>
                    ) : null}
                  </View>
                </View>
                {[sample.title, sample.text, sample.bigText, sample.subText].filter(Boolean).length ? (
                  <Text style={[styles.sampleText, { color: colors.mutedForeground }]}>
                    {[sample.title, sample.text, sample.bigText, sample.subText].filter(Boolean).join(' · ')}
                  </Text>
                ) : null}
                <Text style={[styles.labelTitle, { color: colors.foreground }]}>
                  Rótulo: {labels.find(item => item.value === sample.label)?.title ?? 'pendente'}
                </Text>
                <View style={styles.labels}>
                  {labels.map(item => (
                    <Pressable
                      key={item.value}
                      accessibilityRole="button"
                      accessibilityState={{ selected: sample.label === item.value }}
                      disabled={busy || capture.active}
                      onPress={() => labelSample(sample.id, item.value)}
                      style={[
                        styles.labelChip,
                        {
                          backgroundColor: sample.label === item.value ? colors.accent : colors.secondary,
                          opacity: busy || capture.active ? 0.55 : 1,
                        },
                      ]}
                      testID={`arrow-label-${item.value}`}
                    >
                      <Text style={[styles.labelText, { color: sample.label === item.value ? colors.accentForeground : colors.foreground }]}>
                        {item.title}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ))}

            {capture.samples.length > 0 && !capture.active ? (
              <View style={styles.bottomActions}>
                <Pressable accessibilityRole="button" onPress={exportCapture} style={[styles.action, { backgroundColor: colors.accent }]}>
                  <Text style={[styles.actionText, { color: colors.accentForeground }]}>Compartilhar arquivo da coleta</Text>
                </Pressable>
                <Pressable accessibilityRole="button" disabled={busy} onPress={confirmDelete} style={styles.deleteAction}>
                  <Text style={[styles.actionText, { color: colors.destructive }]}>Apagar coleta e rótulos</Text>
                </Pressable>
              </View>
            ) : null}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  entry: { flexDirection: 'row', alignItems: 'center', gap: 11, borderWidth: 1, borderRadius: 16, padding: 12, marginTop: 10 },
  icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  entryCopy: { flex: 1, gap: 3 },
  title: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  detail: { fontSize: 11, lineHeight: 16, fontFamily: 'Inter_400Regular' },
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 12, gap: 12 },
  headerCopy: { flex: 1, gap: 2 },
  headerTitle: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  content: { padding: 16, paddingBottom: 36, gap: 12 },
  infoCard: { padding: 14, borderRadius: 16, borderWidth: 1 },
  action: { alignItems: 'center', justifyContent: 'center', minHeight: 42, borderRadius: 12, paddingHorizontal: 12, marginTop: 12 },
  actionText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  sample: { borderWidth: 1, borderRadius: 16, padding: 12, gap: 9 },
  sampleTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sampleImage: { width: 72, height: 72, borderRadius: 10 },
  sampleCopy: { flex: 1, gap: 4 },
  sampleDate: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  sampleText: { fontSize: 11, lineHeight: 15, fontFamily: 'Inter_400Regular' },
  labelTitle: { fontSize: 12, fontFamily: 'Inter_600SemiBold', marginTop: 2 },
  labels: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  labelChip: { borderRadius: 14, paddingHorizontal: 10, paddingVertical: 7 },
  labelText: { fontSize: 10, fontFamily: 'Inter_500Medium' },
  bottomActions: { gap: 5, marginTop: 3 },
  deleteAction: { alignItems: 'center', justifyContent: 'center', minHeight: 42, marginTop: 5 },
  error: { fontSize: 12, marginTop: 8 },
});
