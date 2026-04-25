import React from "react";
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  TouchableWithoutFeedback,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AppText } from "../common/AppText";
import { Colors } from "../../constants/colors";
import { SavedTemplate } from "../../types/planner.types";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface SavedTemplatesModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectTemplate: (templateId: string) => void;
  onCreateCustom: () => void;
  templates: SavedTemplate[];
  targetDate: string;
}

export const SavedTemplatesModal: React.FC<SavedTemplatesModalProps> = ({
  visible,
  onClose,
  onSelectTemplate,
  onCreateCustom,
  templates,
  targetDate,
}) => {
  // Format target date for display
  const formatDate = (dateStr: string) => {
    const today = new Date().toISOString().split("T")[0];
    if (dateStr === today) return "Today";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay} />
      </TouchableWithoutFeedback>

      <View style={styles.sheet}>
        {/* Handle */}
        <View style={styles.handleRow}>
          <View style={styles.handle} />
        </View>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <AppText variant="heading1" color={Colors.textPrimary}>
              Load Template
            </AppText>
            <AppText
              variant="caption"
              color={Colors.textMuted}
              style={styles.headerSub}
            >
              Planning for {formatDate(targetDate)}
            </AppText>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <MaterialCommunityIcons
              name="close"
              size={20}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        {/* Template List */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        >
          {templates.map((template) => (
            <TouchableOpacity
              key={template.id}
              style={styles.templateCard}
              onPress={() => onSelectTemplate(template.id)}
              activeOpacity={0.7}
            >
              {/* Accent strip */}
              <View
                style={[
                  styles.accentStrip,
                  { backgroundColor: template.color },
                ]}
              />

              <View style={styles.cardBody}>
                {/* Top row: Icon + Name + Duration */}
                <View style={styles.cardTopRow}>
                  <View
                    style={[
                      styles.templateIcon,
                      { backgroundColor: `${template.color}18` },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={template.icon as any}
                      size={22}
                      color={template.color}
                    />
                  </View>
                  <View style={styles.cardTitleArea}>
                    <AppText variant="heading2" color={Colors.textPrimary}>
                      {template.name}
                    </AppText>
                    <AppText variant="caption" color={Colors.textMuted}>
                      ~{template.estimatedDurationMin} min ·{" "}
                      {template.exercises.length} exercises
                    </AppText>
                  </View>
                  <View style={styles.loadBtnSmall}>
                    <MaterialCommunityIcons
                      name="plus"
                      size={18}
                      color={Colors.primary}
                    />
                  </View>
                </View>

                {/* Description */}
                <AppText
                  variant="bodyMd"
                  color={Colors.textSecondary}
                  style={styles.description}
                  numberOfLines={2}
                >
                  {template.description}
                </AppText>

                {/* Muscle group chips */}
                <View style={styles.chipRow}>
                  {template.muscleGroups.map((mg) => (
                    <View key={mg} style={styles.chip}>
                      <AppText
                        variant="caption"
                        color={Colors.textSecondary}
                        style={styles.chipText}
                      >
                        {mg}
                      </AppText>
                    </View>
                  ))}
                </View>

                {/* Exercise preview */}
                <View style={styles.exercisePreview}>
                  {template.exercises.slice(0, 3).map((ex, i) => (
                    <View key={i} style={styles.exercisePreviewRow}>
                      <View style={styles.previewDot} />
                      <AppText
                        variant="caption"
                        color={Colors.textMuted}
                        style={styles.previewExName}
                      >
                        {ex.exerciseName}
                      </AppText>
                      <AppText
                        variant="caption"
                        color={Colors.textMuted}
                        style={styles.previewMeta}
                      >
                        {ex.targetSets}×{ex.targetReps}
                        {ex.suggestedWeightKg > 0
                          ? ` · ${ex.suggestedWeightKg}kg`
                          : ""}
                      </AppText>
                    </View>
                  ))}
                  {template.exercises.length > 3 && (
                    <AppText
                      variant="caption"
                      color={Colors.textMuted}
                      style={styles.moreText}
                    >
                      +{template.exercises.length - 3} more
                    </AppText>
                  )}
                </View>

                {/* Last used */}
                {template.lastUsed && (
                  <AppText
                    variant="caption"
                    color={Colors.textMuted}
                    style={styles.lastUsed}
                  >
                    Last used:{" "}
                    {(() => {
                      const d = new Date(template.lastUsed + "T00:00:00");
                      return d.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      });
                    })()}
                  </AppText>
                )}
              </View>
            </TouchableOpacity>
          ))}

          {/* Create Custom CTA */}
          <TouchableOpacity
            style={styles.customCta}
            activeOpacity={0.7}
            onPress={onCreateCustom}
          >
            <LinearGradient
              colors={["rgba(77, 142, 255, 0.06)", "rgba(77, 142, 255, 0.02)"]}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
            <MaterialCommunityIcons
              name="pencil-plus-outline"
              size={24}
              color={Colors.primary}
            />
            <View style={styles.customCtaText}>
              <AppText
                variant="bodyLg"
                color={Colors.textPrimary}
                style={{ fontWeight: "600" }}
              >
                Create Custom Workout
              </AppText>
              <AppText variant="caption" color={Colors.textMuted}>
                Build from scratch with your exercises
              </AppText>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={20}
              color={Colors.textMuted}
            />
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: SCREEN_HEIGHT * 0.85,
    backgroundColor: Colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
  },
  handleRow: {
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 4,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.textMuted,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerSub: {
    marginTop: 4,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  listContent: {
    paddingHorizontal: 16,
  },
  templateCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    marginBottom: 12,
    overflow: "hidden",
    flexDirection: "row",
  },
  accentStrip: {
    width: 4,
  },
  cardBody: {
    flex: 1,
    padding: 16,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  templateIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitleArea: {
    flex: 1,
  },
  loadBtnSmall: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(77, 142, 255, 0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  description: {
    marginBottom: 10,
    lineHeight: 18,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: Colors.surfaceAlt,
  },
  chipText: {
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  exercisePreview: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 10,
    padding: 10,
    gap: 6,
    marginBottom: 8,
  },
  exercisePreviewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  previewDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.textMuted,
  },
  previewExName: {
    flex: 1,
  },
  previewMeta: {
    fontFamily: "SpaceGrotesk-Bold",
    fontWeight: "600",
  },
  moreText: {
    paddingLeft: 12,
    fontStyle: "italic",
  },
  lastUsed: {
    fontStyle: "italic",
  },
  customCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(77, 142, 255, 0.15)",
    borderStyle: "dashed",
    overflow: "hidden",
    marginTop: 4,
  },
  customCtaText: {
    flex: 1,
  },
});
