import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  updateUserProfile,
  updateUserPassword,
  uploadAvatarImage,
} from "../store/slices/authSlice";
import { POPULAR_CITIES } from "../constants/locations";
import { THEME } from "../constants/theme";
import { useLanguage } from "../hooks/useLanguage";

export default function EditProfileScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const { t, isBn } = useLanguage();
  const user = useAppSelector((state) => state.auth.user);

  // Helper to extract clean phone without emails
  const extractCleanPhone = (val?: string) => {
    if (!val || typeof val !== "string" || val.includes("@") || !/\d/.test(val)) return "";
    return val.replace(/[^\d\s-]/g, "").trim();
  };

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(extractCleanPhone(user?.phone));
  const [city, setCity] = useState(user?.city || "Dhaka");
  const [about, setAbout] = useState(user?.about || "");
  const [saving, setSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  // Password Management States (Strictly empty by default)
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.name) setName(user.name);
      const cleanPhone = extractCleanPhone(user.phone);
      setPhone(cleanPhone);
      if (user.city) setCity(user.city);
      if (user.about) setAbout(user.about);
    }
  }, [user]);

  const userInitials = (user?.name || "User")
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "U";

  const handlePickAvatar = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(t("permissionRequired"), t("permissionPhotoLibrary"));
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        const formData = new FormData();
        const filename = asset.uri.split("/").pop() || "avatar.jpg";
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : "image/jpeg";

        formData.append("image", {
          uri: asset.uri,
          name: filename,
          type,
        } as any);
        formData.append("avatar", {
          uri: asset.uri,
          name: filename,
          type,
        } as any);

        setAvatarUploading(true);
        setAvatarError(false);
        await dispatch(uploadAvatarImage(formData)).unwrap();
        Alert.alert(t("successTitle"), t("photoUpdatedSuccess"));
      }
    } catch (err: any) {
      Alert.alert(t("failedTitle"), err || t("photoUpdateFailed"));
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert(t("nameRequired"), t("nameRequiredDesc"));
      return;
    }

    const trimmedPhone = phone.trim();
    const cleanDigits = trimmedPhone.replace(/\D/g, "");
    if (trimmedPhone) {
      if (trimmedPhone.includes("@") || /[a-zA-Z]/.test(trimmedPhone)) {
        Alert.alert(
          t("failedTitle"),
          isBn ? "সঠিক মোবাইল নম্বর লিখুন (শুধুমাত্র সংখ্যা)।" : "Please enter a valid phone number (digits only)."
        );
        return;
      }
      if (cleanDigits.length < 8 || cleanDigits.length > 15) {
        Alert.alert(
          t("failedTitle"),
          isBn ? "মোবাইল নম্বরটি ৮ থেকে ১৫ সংখ্যার মধ্যে হতে হবে।" : "Phone number must be between 8 and 15 digits."
        );
        return;
      }
    }

    setSaving(true);
    try {
      await dispatch(
        updateUserProfile({
          name: name.trim(),
          phone: cleanDigits ? cleanDigits : undefined,
          city,
          about: about.trim() || undefined,
        })
      ).unwrap();

      Alert.alert(t("successTitle"), t("profileUpdateSuccess"), [
        { text: t("okText"), onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert(t("failedTitle"), err || t("profileUpdateFailed"));
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async () => {
    const hasExisting = Boolean(user?.hasPassword);
    if (hasExisting && !currentPassword.trim()) {
      Alert.alert(t("failedTitle"), isBn ? "অনুগ্রহ করে বর্তমান পাসওয়ার্ড লিখুন।" : "Please enter your current password.");
      return;
    }

    if (!newPassword || newPassword.trim().length < 6) {
      Alert.alert(t("failedTitle"), t("authErrorPasswordLength"));
      return;
    }

    if (!confirmPassword.trim()) {
      Alert.alert(t("failedTitle"), isBn ? "পাসওয়ার্ড নিশ্চিত করুন।" : "Please confirm your password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert(t("failedTitle"), t("authErrorPasswordMismatch"));
      return;
    }

    setPasswordSaving(true);
    try {
      await dispatch(
        updateUserPassword({
          currentPassword: hasExisting ? currentPassword.trim() : undefined,
          newPassword: newPassword.trim(),
        })
      ).unwrap();

      Alert.alert(
        t("successTitle"),
        hasExisting ? t("passwordUpdatedSuccess") : t("passwordSetSuccess")
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      Alert.alert(t("failedTitle"), err || (isBn ? "পাসওয়ার্ড পরিবর্তন করতে ব্যর্থ হয়েছে।" : "Failed to update password."));
    } finally {
      setPasswordSaving(false);
    }
  };

  const currentAvatar =
    user?.avatar ||
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80";

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={THEME.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t("editProfile")}</Text>
        <View style={{ width: 32 }} />
      </View>

      <View style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: Math.max(insets.bottom, 20) + 40 },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrap}>
            {avatarError || !user?.avatar ? (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={styles.avatarFallbackText}>{userInitials}</Text>
              </View>
            ) : (
              <Image
                source={{ uri: user.avatar }}
                style={styles.avatar}
                contentFit="cover"
                transition={200}
                onError={() => setAvatarError(true)}
              />
            )}
            {avatarUploading && (
              <View style={styles.avatarOverlay}>
                <ActivityIndicator color="#FFFFFF" size="small" />
              </View>
            )}
            <TouchableOpacity
              style={styles.cameraBtn}
              onPress={handlePickAvatar}
              disabled={avatarUploading}
            >
              <Ionicons name="camera" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.changePhotoText}>{t("changePhoto")}</Text>
        </View>

        {/* Inputs */}
        <View style={styles.formCard}>
          <Text style={styles.inputLabel}>{t("fullNameLabel")}</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder={t("fullNamePlaceholder")}
            placeholderTextColor={THEME.colors.textMuted}
          />

          <Text style={[styles.inputLabel, { marginTop: 14 }]}>{t("phoneLabel")}</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={(val) => setPhone(val.replace(/[^\d\s-]/g, ""))}
            keyboardType="phone-pad"
            autoComplete="off"
            placeholder={t("phonePlaceholder")}
            placeholderTextColor={THEME.colors.textMuted}
          />

          <Text style={[styles.inputLabel, { marginTop: 14 }]}>{t("cityDistrictLabel")}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cityScroll}>
            {POPULAR_CITIES.filter((c) => c.id !== "all-bangladesh").map((c) => {
              const isSelected = city === c.name;
              const cityName = isBn ? (c.nameBn || c.name) : c.name;
              return (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.cityChip, isSelected && styles.cityChipActive]}
                  onPress={() => setCity(c.name)}
                >
                  <Text style={[styles.cityChipText, isSelected && styles.cityChipTextActive]}>
                    {cityName}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text style={[styles.inputLabel, { marginTop: 14 }]}>{t("aboutBioLabel")}</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={about}
            onChangeText={setAbout}
            placeholder={t("aboutBioPlaceholder")}
            placeholderTextColor={THEME.colors.textMuted}
            multiline
            numberOfLines={3}
            maxLength={200}
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveBtn, saving && { opacity: 0.7 }]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.saveBtnText}>{t("saveChanges")}</Text>
          )}
        </TouchableOpacity>

        {/* Password Management Card */}
        <View style={styles.passwordCard}>
          <View style={styles.passwordHeader}>
            <View style={styles.passwordIconWrap}>
              <Ionicons name="key-outline" size={18} color={THEME.colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.passwordTitle}>
                {user?.hasPassword ? t("changePasswordTitle") : t("setPasswordTitle")}
              </Text>
              <Text style={styles.passwordDesc}>
                {user?.hasPassword ? t("changePasswordDesc") : t("setPasswordDesc")}
              </Text>
            </View>
          </View>

          {/* Form fields */}
          {user?.hasPassword && (
            <View style={{ marginTop: 12 }}>
              <Text style={styles.inputLabel}>{t("currentPasswordLabel")}</Text>
              <View style={styles.passwordInputWrap}>
                <TextInput
                  style={styles.passwordInput}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  secureTextEntry={!showCurrentPassword}
                  autoComplete="off"
                  textContentType="none"
                  placeholder={t("currentPasswordPlaceholder")}
                  placeholderTextColor={THEME.colors.textMuted}
                />
                <TouchableOpacity
                  onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                  style={styles.eyeBtn}
                >
                  <Ionicons
                    name={showCurrentPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={THEME.colors.textMuted}
                  />
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View style={{ marginTop: 12 }}>
            <Text style={styles.inputLabel}>
              {user?.hasPassword ? t("newPasswordLabel") : t("authPasswordLabel")}
            </Text>
            <View style={styles.passwordInputWrap}>
              <TextInput
                style={styles.passwordInput}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!showNewPassword}
                autoComplete="off"
                textContentType="none"
                placeholder={t("newPasswordPlaceholder")}
                placeholderTextColor={THEME.colors.textMuted}
              />
              <TouchableOpacity
                onPress={() => setShowNewPassword(!showNewPassword)}
                style={styles.eyeBtn}
              >
                <Ionicons
                  name={showNewPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={THEME.colors.textMuted}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={{ marginTop: 12 }}>
            <Text style={styles.inputLabel}>{t("confirmPasswordLabel")}</Text>
            <View style={styles.passwordInputWrap}>
              <TextInput
                style={styles.passwordInput}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                autoComplete="off"
                textContentType="none"
                placeholder={t("confirmPasswordPlaceholder")}
                placeholderTextColor={THEME.colors.textMuted}
              />
              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                style={styles.eyeBtn}
              >
                <Ionicons
                  name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={THEME.colors.textMuted}
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.passwordSubmitBtn, passwordSaving && { opacity: 0.7 }]}
            onPress={handlePasswordSubmit}
            disabled={passwordSaving}
          >
            {passwordSaving ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.passwordSubmitBtnText}>
                {user?.hasPassword ? t("updatePasswordBtn") : t("setPasswordBtn")}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Delete Account Action */}
        <TouchableOpacity
          style={styles.deleteAccountBtn}
          onPress={() => router.push("/delete-account" as any)}
          activeOpacity={0.7}
        >
          <Ionicons name="trash-outline" size={16} color={THEME.colors.danger} />
          <Text style={styles.deleteAccountBtnText}>{t("deleteAccount")}</Text>
        </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: THEME.colors.surface,
  },
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: THEME.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: THEME.colors.text,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  avatarSection: {
    alignItems: "center",
    marginVertical: 16,
  },
  avatarWrap: {
    position: "relative",
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#E2E8F0",
  },
  avatarFallback: {
    backgroundColor: THEME.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarFallbackText: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
  },
  avatarOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 45,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  cameraBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: THEME.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  changePhotoText: {
    fontSize: 12,
    color: THEME.colors.primary,
    fontWeight: "600",
    marginTop: 8,
  },
  formCard: {
    backgroundColor: THEME.colors.surface,
    padding: 16,
    borderRadius: THEME.radii.lg,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    marginBottom: 20,
    ...THEME.shadows.sm,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: THEME.colors.text,
    marginBottom: 6,
  },
  input: {
    backgroundColor: THEME.colors.background,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    borderRadius: THEME.radii.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: THEME.colors.text,
  },
  textArea: {
    height: 70,
    textAlignVertical: "top",
  },
  cityScroll: {
    flexDirection: "row",
  },
  cityChip: {
    backgroundColor: THEME.colors.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: THEME.radii.full,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    marginRight: 6,
  },
  cityChipActive: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  cityChipText: {
    fontSize: 11,
    color: THEME.colors.textSecondary,
    fontWeight: "500",
  },
  cityChipTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  saveBtn: {
    backgroundColor: THEME.colors.primary,
    height: 48,
    borderRadius: THEME.radii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  deleteAccountBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    marginTop: 14,
    gap: 6,
    borderRadius: THEME.radii.md,
    borderWidth: 1,
    borderColor: THEME.colors.danger,
    backgroundColor: THEME.colors.dangerLight,
  },
  deleteAccountBtnText: {
    color: THEME.colors.danger,
    fontSize: 13,
    fontWeight: "700",
  },
  passwordCard: {
    backgroundColor: THEME.colors.surface,
    padding: 16,
    borderRadius: THEME.radii.lg,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    marginTop: 16,
    marginBottom: 6,
    ...THEME.shadows.sm,
  },
  passwordHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 4,
  },
  passwordIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: THEME.colors.primaryLight || "#E8F5E9",
    alignItems: "center",
    justifyContent: "center",
  },
  passwordTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: THEME.colors.text,
  },
  passwordDesc: {
    fontSize: 11,
    color: THEME.colors.textSecondary,
    marginTop: 2,
    lineHeight: 15,
  },
  passwordInputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: THEME.colors.background,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    borderRadius: THEME.radii.md,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: THEME.colors.text,
  },
  eyeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  passwordSubmitBtn: {
    backgroundColor: THEME.colors.text,
    height: 44,
    borderRadius: THEME.radii.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
  },
  passwordSubmitBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
