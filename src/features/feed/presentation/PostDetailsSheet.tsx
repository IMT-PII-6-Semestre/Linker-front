import { MaterialIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { AppRadius, AppSpacing } from '@/app-shell/theme/tokens';
import { useAppTheme } from '@/app-shell/theme/ThemeProvider';
import { AppText } from '@/core/ui/AppText';
import { PressableScale } from '@/core/ui/PressableScale';
import { SheetModal } from '@/core/ui/SheetModal';
import { Tag, TagList } from '@/core/ui/Tag';
import { formatYears } from '@/features/auth/domain/registration';

import {
  postTitle,
  type CandidatoPost,
  type FeedPost,
  type SwipeDirection,
  type VagaPost,
} from '../domain/feed';

interface PostDetailsSheetProps {
  post: FeedPost;
  onClose: () => void;
  /** Sem `onDecide` (ex.: aberto pelo chat), a folha é só leitura. */
  onDecide?: (direction: SwipeDirection) => void;
}

const PASS_COLOR = '#C92A2A';
const LINK_COLOR = '#7B2CBF';

/** "Ver detalhes": o post completo, com as mesmas ações do card. */
export function PostDetailsSheet({ post, onClose, onDecide }: PostDetailsSheetProps) {
  const colors = useAppTheme();

  return (
    <SheetModal
      visible
      testID="post-details"
      title={postTitle(post)}
      onClose={onClose}
      footer={
        onDecide ? (
          <View style={styles.actions}>
            <PressableScale
              testID="details-pass"
              pressedScale={0.96}
              accessibilityRole="button"
              accessibilityLabel="Passar"
              onPress={() => onDecide('pass')}
              style={[
                styles.flex,
                styles.actionButtonBase,
                {
                  backgroundColor: PASS_COLOR,
                  borderColor: PASS_COLOR,
                },
              ]}
            >
              <MaterialIcons name="close" size={20} color={colors.surface} />
              <AppText variant="bodyStrong" style={{ color: colors.surface }}>
                Passar
              </AppText>
            </PressableScale>

            <PressableScale
              testID="details-like"
              pressedScale={0.96}
              accessibilityRole="button"
              accessibilityLabel="Dar link"
              onPress={() => onDecide('like')}
              style={[
                styles.flex,
                styles.actionButtonBase,
                {
                  backgroundColor: 'transparent',
                  borderColor: LINK_COLOR,
                },
              ]}
            >
              <Image
                source={require('../../../../assets/link.png')}
                style={styles.linkIcon}
                resizeMode="contain"
              />
              <AppText variant="bodyStrong" style={{ color: LINK_COLOR }}>
                Dar link
              </AppText>
            </PressableScale>
          </View>
        ) : undefined
      }
    >
      {post.kind === 'vaga' ? (
        <VagaDetails post={post} />
      ) : (
        <CandidatoDetails post={post} />
      )}
    </SheetModal>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <AppText
        variant="bodyStrong"
        color="onSurfaceVariant"
        accessibilityRole="header"
      >
        {title}
      </AppText>

      {children}
    </View>
  );
}

function VagaDetails({ post }: { post: VagaPost }) {
  const { vaga } = post;

  return (
    <>
      <AppText variant="bodyStrong" color="primary">
        {post.empresaNome} • {post.local}
      </AppText>

      <TagList>
        <Tag tone="neutral" icon="payments" label={vaga.faixaSalarial} />
        <Tag tone="neutral" icon="schedule" label={vaga.modalidade} />
        <Tag tone="neutral" icon="description" label={vaga.tipoContrato} />
        <Tag tone="neutral" icon="school" label={vaga.escolaridade} />
      </TagList>

      <Section title="Sobre a vaga">
        <AppText color="onSurface">
          {vaga.descricao}
        </AppText>
      </Section>

      <Section title="Necessário">
        <TagList>
          {vaga.skillsObrigatorias.map((s) => (
            <Tag key={s} label={s} />
          ))}

          {vaga.skillsDesejaveis.map((s) => (
            <Tag key={s} tone="neutral" label={`${s} (desejável)`} />
          ))}
        </TagList>

        <AppText color="onSurface">
          Experiência mínima: {formatYears(vaga.experienciaMinima)}
        </AppText>
      </Section>

      <Section title="Período">
        <AppText color="onSurface">
          {vaga.horario}
        </AppText>
      </Section>

      <Section title="Benefícios">
        <AppText color="onSurface">
          {vaga.beneficios}
        </AppText>
      </Section>
    </>
  );
}

function CandidatoDetails({ post }: { post: CandidatoPost }) {
  return (
    <>
      <Section title="Informações básicas">
        <TagList>
          <Tag
            tone="neutral"
            icon="location-on"
            label={`KSJ${post.local}`}
          />

          <Tag
            tone="neutral"
            icon="person"
            label={`${post.idade} anos`}
          />

          <Tag
            tone="neutral"
            icon="work"
            label={post.cargoDesejado}
          />

          <Tag
            tone="neutral"
            icon="work"
            label={`${formatYears(post.anosExperiencia)} de experiência`}
          />
        </TagList>
      </Section>

      <Section title="Sobre o candidato">
        <AppText color="onSurface">
          {post.experiencias}
        </AppText>
      </Section>

      <Section title="Formação">
        <AppText color="onSurface">
          {post.formacao} ({post.escolaridade})
        </AppText>
      </Section>

      <Section title="Hard skills">
        <TagList>
          {post.hardSkills.map((s) => (
            <Tag key={s} tone="neutral" label={s} />
          ))}
        </TagList>
      </Section>

      <Section title="Soft skills">
        <TagList>
          {post.softSkills.map((s) => (
            <Tag key={s} tone="neutral" label={s} />
          ))}
        </TagList>
      </Section>

      <Section title="O que procura">
        <TagList>
          <Tag
            tone="neutral"
            icon="payments"
            label={post.faixaSalarial}
          />

          {post.modalidades.map((m) => (
            <Tag
              key={m}
              tone="neutral"
              icon="schedule"
              label={m}
            />
          ))}

          {post.tiposContrato.map((t) => (
            <Tag
              key={t}
              tone="neutral"
              icon="description"
              label={t}
            />
          ))}
        </TagList>
      </Section>
    </>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: AppSpacing.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: AppSpacing.sm,
  },
  flex: {
    flex: 1,
  },
  actionButtonBase: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: AppSpacing.xs,
    borderRadius: AppRadius.button ?? 12,
    borderWidth: 1.5,
    paddingHorizontal: AppSpacing.md,
    minHeight: 48,
  },
  linkIcon: {
    width: 20,
    height: 20,
  },
});